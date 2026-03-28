"use client";

import { KitForm } from "../_components/KitForm";

export default function NewKitPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-0.5">
        <h2 className="text-2xl font-bold tracking-tight">Create Kit</h2>
        <p className="text-muted-foreground">
          Add a new model kit to the database.
        </p>
      </div>
      <KitForm />
    </div>
  );
}
