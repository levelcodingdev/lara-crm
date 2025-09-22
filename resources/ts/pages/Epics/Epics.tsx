import { useParams } from "react-router";
import { gql, useQuery } from "@apollo/client";
import EpicsListing from "./components/EpicsListing";

const PROJECT_DETAIL_QUERY = gql`
  query Project($id: ID!) {
    project(id: $id) {
      id
      name
      description
      status
      created_at
      updated_at
      user { id name }
      users { id name email }
    }
  }
`;

const Epics: React.FC = () => {
    const {id} = useParams<{id: string}>();
    const { data, loading } = useQuery(PROJECT_DETAIL_QUERY, {
        variables: { id },
        skip: !id
    });
    const project = data?.project;

    return <>
        <EpicsListing projectId={id ?? '0'}/>
    </>
}

export default Epics;