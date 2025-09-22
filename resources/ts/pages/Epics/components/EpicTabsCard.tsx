import React from "react";
import Tabs, { Tab } from "../../../components/Tabs";

interface EpicTabsCardProps {
  tabs: Tab[];
  active: string;
  onChange: (value: string) => void;
  className?: string;
  children?: React.ReactNode;
}

const EpicTabsCard: React.FC<EpicTabsCardProps> = (props) => {
  return <Tabs {...props} />;
};

export default EpicTabsCard; 