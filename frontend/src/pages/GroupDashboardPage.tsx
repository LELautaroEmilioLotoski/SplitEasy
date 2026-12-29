import { useParams } from "react-router-dom";
import { GroupDashboard } from "../components/group/GroupDashboard";
import { NotFoundPage } from "./NotFoundPage";

export function GroupDashboardPage() {
  const { token } = useParams();

  if (!token) {
    return <NotFoundPage />;
  }

  return <GroupDashboard key={token} token={token} />;
}