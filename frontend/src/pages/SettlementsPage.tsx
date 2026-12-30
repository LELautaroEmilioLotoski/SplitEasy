import { useParams } from "react-router-dom";
import { Settlements } from "../components/settlement/Settlements";
import { NotFoundPage } from "./NotFoundPage";

export function SettlementsPage() {
  const { token } = useParams();

  if (!token) {
    return <NotFoundPage />;
  }

  return <Settlements key={token} token={token} />;
}