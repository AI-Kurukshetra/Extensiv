"use client";

import type { FormEvent } from "react";
import { useMemo, useState } from "react";
import { EntityForm } from "@/components/crud/EntityForm";
import { ListView } from "@/components/crud/ListView";
import type { CrudField, CrudModuleConfig, CrudRecord } from "@/types/crud";

interface CrudPageProps {
  config: CrudModuleConfig;
}

const createInitialValues = (fields: CrudField[]) =>
  fields.reduce<Record<string, string>>((accumulator, field) => {
    accumulator[field.name] = "";
    return accumulator;
  }, {});

const castFieldValue = (field: CrudField, value: string) => {
  if (field.type === "number") {
    return Number(value || 0);
  }
  return value;
};

export const CrudPage = ({ config }: CrudPageProps) => {
  const initialValues = useMemo(() => createInitialValues(config.fields), [config.fields]);
  const [records, setRecords] = useState<CrudRecord[]>(config.sampleItems);
  const [createValues, setCreateValues] = useState<Record<string, string>>(initialValues);
  const [activeEditId, setActiveEditId] = useState(config.sampleItems[0]?.id ?? "");
  const [editValues, setEditValues] = useState<Record<string, string>>(() => {
    const first = config.sampleItems[0];
    if (!first) {
      return initialValues;
    }

    const mapped: Record<string, string> = {};
    config.fields.forEach((field) => {
      mapped[field.name] = String(first[field.name] ?? "");
    });
    return mapped;
  });

  const onCreateValueChange = (field: string, value: string) => {
    setCreateValues((previous) => ({ ...previous, [field]: value }));
  };

  const onEditValueChange = (field: string, value: string) => {
    setEditValues((previous) => ({ ...previous, [field]: value }));
  };

  const syncEditValues = (record: CrudRecord) => {
    const mapped: Record<string, string> = {};
    config.fields.forEach((field) => {
      mapped[field.name] = String(record[field.name] ?? "");
    });
    setEditValues(mapped);
  };

  const selectRecordForEdit = (recordId: string) => {
    const record = records.find((entry) => entry.id === recordId);
    if (!record) {
      return;
    }
    setActiveEditId(recordId);
    syncEditValues(record);
  };

  const createRecord = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const newRecord: CrudRecord = {
      id: `${config.slug}-${Date.now()}`,
    };

    config.fields.forEach((field) => {
      newRecord[field.name] = castFieldValue(field, createValues[field.name]);
    });

    setRecords((previous) => [newRecord, ...previous]);
    setCreateValues(initialValues);

    if (!activeEditId) {
      setActiveEditId(newRecord.id);
      syncEditValues(newRecord);
    }
  };

  const updateRecord = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!activeEditId) {
      return;
    }

    setRecords((previous) =>
      previous.map((record) => {
        if (record.id !== activeEditId) {
          return record;
        }

        const updated = { ...record };
        config.fields.forEach((field) => {
          updated[field.name] = castFieldValue(field, editValues[field.name]);
        });

        return updated;
      }),
    );
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-panel">
        <p className="text-xs uppercase tracking-[0.22em] text-sky-600">Operations Module</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900">{config.title}</h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">{config.description}</p>
      </section>

      <ListView title={config.title} columns={config.listColumns} records={records} onEdit={selectRecordForEdit} />

      <div className="grid gap-6 xl:grid-cols-2">
        <EntityForm
          view="Create"
          fields={config.fields}
          values={createValues}
          onChange={onCreateValueChange}
          onSubmit={createRecord}
          submitLabel={`Create ${config.title}`}
        />
        <EntityForm
          view="Edit"
          fields={config.fields}
          values={editValues}
          onChange={onEditValueChange}
          onSubmit={updateRecord}
          submitLabel={activeEditId ? `Update ${config.title}` : "Select a row from list view first"}
          disabled={!activeEditId}
        />
      </div>
    </div>
  );
};
