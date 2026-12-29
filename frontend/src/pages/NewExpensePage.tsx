import { useParams } from "react-router-dom";
import { NewExpense } from "../components/expense/NewExpense";
import { NotFoundPage } from "./NotFoundPage";

export function NewExpensePage() {
  const { token } = useParams();

  if (!token) {
    return <NotFoundPage />;
  }

  return <NewExpense key={token} token={token} />;
}