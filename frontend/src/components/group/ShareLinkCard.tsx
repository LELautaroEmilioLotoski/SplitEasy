import { useEffect, useState } from "react";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { TextField } from "../ui/TextField";

const SHARE_INPUT_ID = "group-share-link";

type Feedback = "idle" | "copied" | "failed";

interface ShareLinkCardProps {
  token: string;
  groupName: string;
}

export function ShareLinkCard({ token, groupName }: ShareLinkCardProps) {
  const shareUrl = `${window.location.origin}/groups/${token}`;
  const [feedback, setFeedback] = useState<Feedback>("idle");
  const canShare = typeof navigator.share === "function";

  useEffect(() => {
    if (feedback === "idle") {
      return undefined;
    }
    const timeout = window.setTimeout(() => setFeedback("idle"), 3500);
    return () => window.clearTimeout(timeout);
  }, [feedback]);

  const selectInput = () => {
    const element = document.getElementById(SHARE_INPUT_ID);
    if (element instanceof HTMLInputElement) {
      element.select();
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setFeedback("copied");
    } catch {
      selectInput();
      setFeedback("failed");
    }
  };

  const handleShare = async () => {
    try {
      await navigator.share({
        title: "SplitEasy",
        text: `Sumate al grupo "${groupName}" en SplitEasy`,
        url: shareUrl,
      });
    } catch {
      return;
    }
  };

  return (
    <Card className="space-y-3">
      <div>
        <h2 className="text-lg font-semibold">Compartir el grupo</h2>
        <p className="text-sm text-slate-600">
          Cualquiera que tenga este enlace puede ver y modificar el grupo. Compartilo solo con quienes participan.
        </p>
      </div>

      <TextField
        id={SHARE_INPUT_ID}
        label="Enlace del grupo"
        readOnly
        value={shareUrl}
        onFocus={(event) => event.currentTarget.select()}
      />

      <div className="flex gap-2">
        <Button className="flex-1 sm:flex-none" onClick={handleCopy}>
          Copiar enlace
        </Button>
        {canShare && (
          <Button variant="secondary" className="flex-1 sm:flex-none" onClick={handleShare}>
            Compartir
          </Button>
        )}
      </div>

      <p aria-live="polite" className="min-h-5 text-sm text-slate-600">
        {feedback === "copied" && "Enlace copiado"}
        {feedback === "failed" && "No pudimos copiarlo automáticamente. Quedó seleccionado para que lo copies a mano."}
      </p>
    </Card>
  );
}