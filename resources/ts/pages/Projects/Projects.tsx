import React, { useState } from 'react';
import StatsCard from "../../components/StatsCard";
import ProjectCard from "./components/ProjectCard";
import NewProjectModal from "./components/NewProjectModal";
import ProjectsListing from './components/ProjectsListing';
import { gql, useQuery } from '@apollo/client';

const PROJECT_STATS_QUERY = gql`
  query ProjectStats {
    projectStats {
      active
      completed
      total
    }
  }
`;

const Projects: React.FC = () => {
    return <ProjectsListing />;
}

export default Projects;