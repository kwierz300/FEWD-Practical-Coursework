// Handles the task form, input validation and submission.

import { useEffect, useState } from "react";
import { BsExclamationTriangle } from "react-icons/bs";
import FormField from "../common/FormField";
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from "../../utils/taskOptions";
import { validateTaskForm } from "../../utils/taskValidation";
import { todayISO } from "../../utils/dates";
import { formToTask } from "../../utils/taskFormValues";

const TaskForm = ({ initialValues, isNew, modules = [], onSubmit, onCancel }) => {
  const [form, setForm] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);

  // "Dirty" = the user changed something that is not saved yet.
  const isDirty = JSON.stringify(form) !== JSON.stringify(initialValues);

  // Warn before closing or refreshing the browser tab with unsaved changes.
  useEffect(() => {
    if (!isDirty) return undefined;
    const warn = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  const handleCancel = () => {
    if (isDirty) setConfirmLeave(true);
    else onCancel();
  };

  const update = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    // Remove the error of a field as soon as the user changes it.
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const showErrors = (found) => {
    setErrors(found);
    const first = Object.keys(found).find((key) => found[key]);
    if (first) document.getElementById(first)?.focus();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const found = validateTaskForm(form, { isNew, originalDeadline: initialValues.deadline });
    if (Object.keys(found).length) {
      showErrors(found);
      return;
    }

    setBusy(true);
    try {
      await onSubmit(formToTask(form));
    } catch (err) {
      setFormError(err.message);
      if (err.details) showErrors(err.details);
      setBusy(false);
    }
  };

  const today = todayISO();

  return (
    <form onSubmit={handleSubmit} noValidate>
      {formError && (
        <div className="alert alert-danger" role="alert">
          {formError}
        </div>
      )}

      <div className="row">
        <div className="col-12 col-lg-7">
          <FormField id="title" label="Title" value={form.title} onChange={update} error={errors.title} maxLength={100} showCount required />

          <FormField
            id="module"
            label="Module"
            value={form.module}
            onChange={update}
            error={errors.module}
            list="module-suggestions"
            hint="Choose an existing module or type a new one."
            maxLength={60}
            required
          />
          <datalist id="module-suggestions">
            {modules.map((module) => (
              <option key={module} value={module} />
            ))}
          </datalist>

          <FormField
            id="description"
            label="Description"
            as="textarea"
            rows={4}
            value={form.description}
            onChange={update}
            error={errors.description}
            maxLength={1000}
            showCount
          />

          <FormField
            id="notes"
            label="Notes"
            as="textarea"
            rows={3}
            value={form.notes}
            onChange={update}
            error={errors.notes}
            maxLength={1000}
            showCount
          />
        </div>

        <div className="col-12 col-lg-5">
          <div className="row">
            <FormField
              className="col-6"
              id="startDate"
              label="Start date"
              type="date"
              value={form.startDate}
              onChange={update}
              error={errors.startDate}
              max={form.deadline || undefined}
            />
            <FormField
              className="col-6"
              id="deadline"
              label="Deadline"
              type="date"
              value={form.deadline}
              onChange={update}
              error={errors.deadline}
              min={isNew ? today : undefined}
              required
            />
          </div>

          <div className="row">
            <FormField className="col-6" id="priority" label="Priority" as="select" value={form.priority} onChange={update} error={errors.priority}>
              {PRIORITY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </FormField>
            <FormField className="col-6" id="status" label="Status" as="select" value={form.status} onChange={update} error={errors.status}>
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </FormField>
          </div>

          <div className="row">
            <FormField
              className="col-6"
              id="estimatedHours"
              label="Planned hours"
              type="number"
              min="0"
              max="1000"
              step="0.5"
              value={form.estimatedHours}
              onChange={update}
              error={errors.estimatedHours}
              hint="Used for the weekly workload chart."
            />
            <FormField
              className="col-6"
              id="actualHours"
              label="Hours spent"
              type="number"
              min="0"
              max="1000"
              step="0.5"
              value={form.actualHours}
              onChange={update}
              error={errors.actualHours}
              hint="Update as you work."
            />
          </div>

          <FormField
            id="tags"
            label="Tags"
            value={form.tags}
            onChange={update}
            error={errors.tags}
            hint="Separate tags with commas, e.g. exam, reading"
          />
        </div>
      </div>

      {confirmLeave && (
        <div className="alert alert-warning d-flex flex-wrap align-items-center gap-2" role="alert">
          <BsExclamationTriangle aria-hidden="true" />
          <span className="me-auto">You have unsaved changes. Leave without saving?</span>
          <button type="button" className="btn btn-sm btn-warning" onClick={onCancel}>
            Leave without saving
          </button>
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setConfirmLeave(false)}>
            Keep editing
          </button>
        </div>
      )}

      <div className="d-flex flex-wrap gap-2 justify-content-end align-items-center border-top pt-3">
        {isDirty && !confirmLeave && <span className="small text-muted me-auto">Unsaved changes</span>}
        <button type="button" className="btn btn-outline-secondary" onClick={handleCancel} disabled={busy}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? "Saving..." : isNew ? "Create task" : "Save changes"}
        </button>
      </div>
    </form>
  );
};

export default TaskForm;
