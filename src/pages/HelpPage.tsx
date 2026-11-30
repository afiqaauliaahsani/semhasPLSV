import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { GuideDialog } from "../components/home/GuideDialog";

export function HelpPage() {
  const navigate = useNavigate();
  const tutup = useCallback(() => navigate("/"), [navigate]);

  return <GuideDialog open onClose={tutup} />;
}
