import { useEffect, useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import type { Setting } from "../../domain/entities/Setting";
import type { SettingsUseCases } from "../../application/use-cases/settingsUseCases";
import { useSettings, useUpdateSettings } from "../hooks/useSettings";
import { createNewSettingDraft } from "../settingsDefaults";
import { InlineError, LoadingLine, PageHeader } from "../../../../components/ui";
import "./SettingsPage.css";

export function SettingsPage({
  canEdit,
  useCases,
}: {
  canEdit: boolean;
  useCases: SettingsUseCases;
}) {
  const {
    data,
    isLoading,
    isError,
  } = useSettings(useCases);
  const [draft, setDraft] = useState<Setting[]>([]);
  useEffect(() => {
    if (!data) return;
    setDraft(data.map((setting) => ({ ...setting })));
  }, [data]);
  const mutation = useUpdateSettings(useCases);
  const update = (index: number, key: keyof Setting, value: string) =>
    setDraft((items) =>
      items.map((item, row) =>
        row === index ? { ...item, [key]: value } : item,
      ),
    );
  const remove = (index: number) =>
    setDraft((items) => items.filter((_, row) => row !== index));
  const add = () =>
    setDraft((items) => [...items, createNewSettingDraft()]);
  const save = () =>
    mutation.mutate(
      draft.map(({ settingGroup, settingKey, settingValue }) => ({
        settingGroup,
        settingKey,
        settingValue,
      })),
    );

  return (
    <>
      <PageHeader
        eyebrow="Administration / Configuration"
        title="School settings"
        action={
          canEdit ? (
            <button
              className="button button-primary"
              onClick={save}
              disabled={mutation.isPending || !draft.length}
            >
              <Save size={16} />{" "}
              {mutation.isPending ? "Saving..." : "Save changes"}
            </button>
          ) : undefined
        }
      />
      <section className="data-section">
        <div className="toolbar">
          <div>
            <h2>Configuration values</h2>
            <span>Changes apply to this school only</span>
          </div>
          {canEdit && (
            <button className="button button-quiet" onClick={add}>
              <Plus size={16} /> Add setting
            </button>
          )}
        </div>
        {isLoading && <LoadingLine />}
        {isError && <InlineError message="Settings could not be loaded." />}
        <div className="settings-list">
          <div className="settings-head">
            <span>Group</span>
            <span>Setting key</span>
            <span>Value</span>
            <span />
          </div>
          {draft.map((setting, index) => (
            <div
              className="setting-row"
              key={`${setting.id ?? "new"}-${index}`}
            >
              <input
                aria-label="Setting group"
                value={setting.settingGroup}
                disabled={!canEdit}
                onChange={(event) =>
                  update(index, "settingGroup", event.target.value)
                }
              />
              <input
                aria-label="Setting key"
                value={setting.settingKey}
                disabled={!canEdit}
                onChange={(event) =>
                  update(index, "settingKey", event.target.value)
                }
              />
              <input
                aria-label="Setting value"
                value={setting.settingValue ?? ""}
                disabled={!canEdit}
                onChange={(event) =>
                  update(index, "settingValue", event.target.value)
                }
              />
              {canEdit && (
                <button
                  className="icon-button danger-icon"
                  aria-label="Remove setting"
                  onClick={() => remove(index)}
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          ))}
          {!isLoading && draft.length === 0 && (
            <div className="empty-state">No settings configured.</div>
          )}
        </div>
        {mutation.isError && (
          <InlineError message="Settings could not be saved. Check that each setting key is unique." />
        )}
        {mutation.isSuccess && (
          <p className="success-message">Settings saved.</p>
        )}
      </section>
    </>
  );
}
