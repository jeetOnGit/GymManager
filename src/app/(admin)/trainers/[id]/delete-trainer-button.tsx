"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { deleteTrainer } from "@/app/actions/trainers";

export default function DeleteTrainerButton({
  trainerId,
  trainerName,
}: {
  trainerId: string;
  trainerName: string;
}) {
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${trainerName}?\n\nAssigned members will remain in the gym but will become unassigned.`
    );

    if (!confirmed) return;

    setDeleting(true);

    try {
      await deleteTrainer(trainerId);
    } catch (error) {
      console.error(error);
      setDeleting(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={deleting}
      className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-destructive/30 px-4 text-sm font-medium text-destructive transition hover:bg-destructive/10 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <Trash2 className="h-4 w-4" />

      {deleting ? "Deleting..." : "Delete"}
    </button>
  );
}