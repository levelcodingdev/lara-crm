import { Link, useParams } from "react-router"
import { gql, useQuery } from "@apollo/client"
import React from "react"
import EpicHeader from "./components/EpicHeader";
import EpicTabsCard from "./components/EpicTabsCard";
import DetailsTab from "./components/Tabs/DetailsTab";
import SprintsTab from "./components/Tabs/SprintsTab";
import TasksTab from "./components/Tabs/TasksTab";
import TeamTab from "./components/Tabs/TeamTab";
import ActivityTab from "./components/Tabs/ActivityTab";
import { Tab } from "../../components/Tabs";

const EPIC_DETAIL_QUERY = gql`
  query Epic($id: ID!) {
    epic(id: $id) {
      id
      project_id
      name
      description
      short_description
      priority
      status
      end_date
      created_at
      updated_at
      tasks_count
      sprints_count
      tasks_completed
      estimated_hours
      user {
        id
        name
        email
      }
      project {
        id
        name
      }
    }
  }
`;

const EpicDetail = () => {
    const { id } = useParams<{id: string}>();
    const { data, loading, error } = useQuery(EPIC_DETAIL_QUERY, { variables: { id }, fetchPolicy: 'network-only' });
    const epic = data?.epic;
    const [activeTab, setActiveTab] = React.useState("details");
    
    // Create tab list with badges for counts
    const tabList: Tab[] = [
      { label: "Details", value: "details" },
      { 
        label: "Sprints", 
        value: "sprints",
        badge: epic?.sprints_count ? epic.sprints_count.toString() : undefined
      },
      { 
        label: "Tasks", 
        value: "tasks",
        badge: epic?.tasks_count ? epic.tasks_count.toString() : undefined
      },
      { label: "Team", value: "team" },
      { label: "Activity", value: "activity" },
    ];

    if (loading) return (
      <div className="flex justify-center items-center py-16">
        <span className="inline-block w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></span>
      </div>
    );
    if (error || !epic) return <div className="text-center py-8 text-red-500">Epic not found.</div>;

    return (
      <>
        <div className="mb-8">
          <Link to={`/project/${epic.project_id}`}
            className="inline-block px-4 py-2 rounded bg-gray-100 text-gray-700 hover:bg-gray-200 transition"
          >
            &larr; Back
          </Link>
        </div>

        <EpicHeader epic={epic} />
        {/* Tabs Section */}
        <EpicTabsCard tabs={tabList} active={activeTab} onChange={setActiveTab}>
          {activeTab === "details" && <DetailsTab epic={epic} />}
          {activeTab === "sprints" && <SprintsTab epic={epic} />}
          {activeTab === "tasks" && <TasksTab epic={epic} />}
          {activeTab === "team" && <TeamTab epic={epic} />}
          {activeTab === "activity" && <ActivityTab epic={epic} />}
        </EpicTabsCard>
      </>
    );
}

export default EpicDetail;