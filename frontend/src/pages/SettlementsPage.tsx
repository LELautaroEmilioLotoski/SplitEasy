import { useParams } from "react-router-dom";
import { PagePlaceholder } from "../components/PagePlaceholder";

export function SettlementsPage() {
  const { token } = useParams();

  return <PagePlaceholder title="Liquidación" task="Tarea 6.7" detail={`Token: ${token}`} />;
}