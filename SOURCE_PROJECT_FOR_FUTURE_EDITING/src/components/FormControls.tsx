import type { AnswerValue, QuestionType, RoundOneQuestion } from "../types";
import { prettifyKey } from "../engine/questionEngine";
import { SpeechInput } from "./SpeechInput";


function getOrdinalSuffix(day: number): string {
  if (day >= 11 && day <= 13) return "th";
  const finalDigit = day % 10;
  if (finalDigit === 1) return "st";
  if (finalDigit === 2) return "nd";
  if (finalDigit === 3) return "rd";
  return "th";
}

function formatReadableDate(value: string): string {
  if (!value || value === "unsure") return value === "unsure" ? "Unsure" : "No date selected";
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return "No date selected";
  const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "long" }).format(date);
  const month = new Intl.DateTimeFormat("en-GB", { month: "long" }).format(date);
  const day = date.getDate();
  const year = date.getFullYear();
  return `${weekday}, ${day}${getOrdinalSuffix(day)} ${month} ${year}`;
}

interface FieldProps {
  label: string;
  value: AnswerValue;
  type?: QuestionType | "date" | "select";
  options?: string[];
  required?: boolean;
  help?: string;
  min?: number;
  onChange: (value: AnswerValue) => void;
}

export function Field({
  label,
  value,
  type = "text",
  options = [],
  required = false,
  help,
  min,
  onChange
}: FieldProps) {
  const stringValue = value === undefined || value === null ? "" : String(value);
  const appendSpeech = (text: string, separator = " ") => {
    const next = stringValue.trim() ? `${stringValue}${separator}${text}` : text;
    onChange(next);
  };

  if (type === "textarea" || type === "people-list-or-unsure" || type === "people-roles-list") {
    return (
      <label className="field">
        <span>
          {label}
          {required ? <b>Required</b> : null}
        </span>
        <div className="dictation-wrap textarea-wrap">
          <textarea aria-label={label} value={stringValue} onChange={(event) => onChange(event.target.value)} />
          <SpeechInput onText={(text) => appendSpeech(text, stringValue.trim() ? "\n" : "")} />
        </div>
        {help ? <small>{help}</small> : null}
      </label>
    );
  }

  if (type === "dropdown" || type === "select") {
    return (
      <label className="field">
        <span>
          {label}
          {required ? <b>Required</b> : null}
        </span>
        <select aria-label={label} value={stringValue} onChange={(event) => onChange(event.target.value)}>
          <option value="">Choose...</option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        {help ? <small>{help}</small> : null}
      </label>
    );
  }

  if (type === "multi-select") {
    const selected = Array.isArray(value) ? value : [];
    return (
      <fieldset className="field fieldset">
        <legend>
          {label}
          {required ? <b>Required</b> : null}
        </legend>
        <div className="checkbox-grid">
          {options.map((option) => (
            <label key={option} className="check-row">
              <input
                type="checkbox"
                checked={selected.includes(option)}
                onChange={(event) => {
                  const next = event.target.checked
                    ? [...selected, option]
                    : selected.filter((item) => item !== option);
                  onChange(next);
                }}
              />
              <span>{option}</span>
            </label>
          ))}
        </div>
        {help ? <small>{help}</small> : null}
      </fieldset>
    );
  }

  if (type === "yes-no" || type === "yes-no-unsure") {
    const choices = type === "yes-no" ? ["yes", "no"] : ["yes", "no", "unsure"];
    return (
      <fieldset className="field fieldset">
        <legend>
          {label}
          {required ? <b>Required</b> : null}
        </legend>
        <div className="segmented">
          {choices.map((choice) => (
            <button
              className={stringValue === choice ? "selected" : ""}
              key={choice}
              type="button"
              onClick={() => onChange(choice)}
            >
              {prettifyKey(choice)}
            </button>
          ))}
        </div>
        {help ? <small>{help}</small> : null}
      </fieldset>
    );
  }

  if (type === "date-or-unsure") {
    return (
      <label className="field">
        <span>
          {label}
          {required ? <b>Required</b> : null}
        </span>
        <div className="inline-control">
          <input
            aria-label={label}
            type="date"
            value={stringValue === "unsure" ? "" : stringValue}
            onChange={(event) => onChange(event.target.value)}
          />
          <button type="button" className="secondary" onClick={() => onChange("unsure")}>
            Mark Unsure
          </button>
        </div>
        {stringValue ? <small className="readable-date">{formatReadableDate(stringValue)}</small> : null}
        {help ? <small>{help}</small> : null}
      </label>
    );
  }

  if (type === "date") {
    return (
      <label className="field">
        <span>
          {label}
          {required ? <b>Required</b> : null}
        </span>
        <input
          aria-label={label}
          type="date"
          value={stringValue}
          onChange={(event) => onChange(event.target.value)}
        />
        {stringValue ? <small className="readable-date">{formatReadableDate(stringValue)}</small> : null}
        {help ? <small>{help}</small> : null}
      </label>
    );
  }

  if (type === "number" || type === "number-or-unsure") {
    return (
      <label className="field">
        <span>
          {label}
          {required ? <b>Required</b> : null}
        </span>
        <div className="inline-control">
          <input
            aria-label={label}
            min={min}
            type="number"
            value={stringValue === "unsure" ? "" : stringValue}
            onChange={(event) => onChange(event.target.value === "" ? "" : Number(event.target.value))}
          />
          {type === "number-or-unsure" ? (
            <button type="button" className="secondary" onClick={() => onChange("unsure")}>
              Mark Unsure
            </button>
          ) : null}
        </div>
        {help ? <small>{help}</small> : null}
      </label>
    );
  }

  return (
    <label className="field">
      <span>
        {label}
        {required ? <b>Required</b> : null}
      </span>
      <div className="dictation-wrap">
        <input aria-label={label} value={stringValue} onChange={(event) => onChange(event.target.value)} />
        <SpeechInput onText={(text) => appendSpeech(text)} />
      </div>
      {help ? <small>{help}</small> : null}
    </label>
  );
}

interface QuestionFieldProps {
  question: RoundOneQuestion;
  value: AnswerValue;
  required: boolean;
  onChange: (value: AnswerValue) => void;
}

export function QuestionField({ question, value, required, onChange }: QuestionFieldProps) {
  return (
    <Field
      label={question.label}
      value={value}
      type={question.type}
      options={question.options}
      required={required}
      help={question.help}
      min={question.min}
      onChange={onChange}
    />
  );
}
