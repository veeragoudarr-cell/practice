import { useState } from 'react'

const initialFields = [
  { id: 'name', label: 'Full name', type: 'text', required: true },
  { id: 'email', label: 'Email address', type: 'email', required: true },
  { id: 'department', label: 'Department', type: 'select', required: true },
  { id: 'updates', label: 'Send me product updates', type: 'checkbox', required: false },
]

const fieldTypeNames = {
  text: 'Text',
  email: 'Email',
  select: 'Dropdown',
  checkbox: 'Checkbox',
}

let nextFieldId = 0

function createField(type, number) {
  const label = `${fieldTypeNames[type]} field ${number}`
  return {
    id: `field-${++nextFieldId}`,
    label,
    type,
    required: false,
  }
}

function emptyValues(fields) {
  return Object.fromEntries(
    fields.map((field) => [field.id, field.type === 'checkbox' ? false : '']),
  )
}

function validate(fields, values) {
  const errors = {}
  for (const field of fields) {
    const value = values[field.id]
    if (field.required && (field.type === 'checkbox' ? !value : !value?.trim())) {
      errors[field.id] = `${field.label} is required.`
    } else if (
      field.type === 'email' &&
      value &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
    ) {
      errors[field.id] = 'Enter a valid email address.'
    }
  }
  return errors
}

function App() {
  const [fields, setFields] = useState(initialFields)
  const [values, setValues] = useState(() => emptyValues(initialFields))
  const [fieldType, setFieldType] = useState('text')
  const [errors, setErrors] = useState({})
  const [submittedData, setSubmittedData] = useState(null)

  function addField() {
    const field = createField(fieldType, fields.length + 1)
    setFields((current) => [...current, field])
    setValues((current) => ({
      ...current,
      [field.id]: field.type === 'checkbox' ? false : '',
    }))
    setErrors((current) => ({ ...current, [field.id]: undefined }))
  }

  function removeField(id) {
    setFields((current) => current.filter((field) => field.id !== id))
    setValues((current) => {
      const next = { ...current }
      delete next[id]
      return next
    })
    setErrors((current) => {
      const next = { ...current }
      delete next[id]
      return next
    })
  }

  function updateValue(field, value) {
    setValues((current) => ({ ...current, [field.id]: value }))
    setErrors((current) => ({ ...current, [field.id]: undefined }))
  }

  function toggleRequired(id) {
    setFields((current) =>
      current.map((field) =>
        field.id === id ? { ...field, required: !field.required } : field,
      ),
    )
    setErrors((current) => ({ ...current, [id]: undefined }))
  }

  function resetForm() {
    setValues(emptyValues(fields))
    setErrors({})
    setSubmittedData(null)
  }

  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validate(fields, values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setSubmittedData(null)
      return
    }

    setSubmittedData(
      Object.fromEntries(fields.map((field) => [field.label, values[field.id]])),
    )
    setValues(emptyValues(fields))
  }

  return (
    <main className="page-shell">
      <header className="page-header">
        <div className="brand-mark" aria-hidden="true">F</div>
        <div>
          <p className="eyebrow">FORM BUILDER</p>
          <h1>Dynamic form</h1>
          <p className="intro">Create your form, add fields, and see your responses as JSON.</p>
        </div>
      </header>

      <div className="workspace">
        <section className="form-card" aria-labelledby="form-title">
          <div className="card-heading">
            <div>
              <p className="eyebrow">YOUR FORM</p>
              <h2 id="form-title">Contact details</h2>
            </div>
            <span className="field-count">{fields.length} fields</span>
          </div>

          <form noValidate onSubmit={handleSubmit}>
            <div className="fields-list">
              {fields.map((field, index) => {
                const errorId = `${field.id}-error`
                return (
                  <div className="field-card" key={field.id}>
                    <div className="field-topline">
                      <span className="field-number">{String(index + 1).padStart(2, '0')}</span>
                      <label className="field-label" htmlFor={field.id}>{field.label}</label>
                      <button
                        className="remove-button"
                        type="button"
                        aria-label={`Remove ${field.label}`}
                        onClick={() => removeField(field.id)}
                      >
                        Remove
                      </button>
                    </div>

                    {field.type === 'select' ? (
                      <select
                        id={field.id}
                        value={values[field.id]}
                        onChange={(event) => updateValue(field, event.target.value)}
                        aria-invalid={Boolean(errors[field.id])}
                        aria-describedby={errors[field.id] ? errorId : undefined}
                      >
                        <option value="">Choose a department</option>
                        <option value="Engineering">Engineering</option>
                        <option value="Design">Design</option>
                        <option value="Marketing">Marketing</option>
                        <option value="Other">Other</option>
                      </select>
                    ) : field.type === 'checkbox' ? (
                      <label className="checkbox-control" htmlFor={field.id}>
                        <input
                          id={field.id}
                          type="checkbox"
                          checked={Boolean(values[field.id])}
                          onChange={(event) => updateValue(field, event.target.checked)}
                          aria-invalid={Boolean(errors[field.id])}
                          aria-describedby={errors[field.id] ? errorId : undefined}
                        />
                        <span>Yes, I agree</span>
                      </label>
                    ) : (
                      <input
                        id={field.id}
                        type={field.type}
                        value={values[field.id]}
                        onChange={(event) => updateValue(field, event.target.value)}
                        placeholder={field.type === 'email' ? 'you@example.com' : 'Type your answer'}
                        aria-invalid={Boolean(errors[field.id])}
                        aria-describedby={errors[field.id] ? errorId : undefined}
                      />
                    )}

                    <div className="field-footer">
                      <label className="required-toggle">
                        <input
                          type="checkbox"
                          checked={field.required}
                          onChange={() => toggleRequired(field.id)}
                        />
                        Required
                      </label>
                      {errors[field.id] && (
                        <p className="error-message" id={errorId} role="alert">
                          {errors[field.id]}
                        </p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="add-field-row">
              <label className="sr-only" htmlFor="new-field-type">Field type</label>
              <select
                id="new-field-type"
                value={fieldType}
                onChange={(event) => setFieldType(event.target.value)}
              >
                {Object.entries(fieldTypeNames).map(([type, name]) => (
                  <option value={type} key={type}>{name}</option>
                ))}
              </select>
              <button className="button button-outline" type="button" onClick={addField}>
                <span aria-hidden="true">＋</span> Add field
              </button>
            </div>

            <div className="form-actions">
              <button className="button button-quiet" type="button" onClick={resetForm}>
                Reset form
              </button>
              <button className="button button-primary" type="submit">
                Submit form <span aria-hidden="true">→</span>
              </button>
            </div>
          </form>
        </section>

        <aside className="response-card" aria-labelledby="response-title">
          <div className="card-heading response-heading">
            <div>
              <p className="eyebrow">LIVE OUTPUT</p>
              <h2 id="response-title">Submitted data</h2>
            </div>
            <span className={`status-dot${submittedData ? ' is-ready' : ''}`} aria-label={submittedData ? 'Response ready' : 'Waiting for submission'} />
          </div>
          <p className="response-hint">
            {submittedData
              ? 'Your response was submitted successfully.'
              : 'Your response will appear here after you submit the form.'}
          </p>
          <pre
            className={`json-output${submittedData ? ' has-data' : ''}`}
            aria-label="Submitted JSON"
            aria-live="polite"
          >
            {JSON.stringify(submittedData ?? {}, null, 2)}
          </pre>
          {submittedData && (
            <button className="copy-button" type="button" onClick={() => navigator.clipboard.writeText(JSON.stringify(submittedData, null, 2))}>
              Copy JSON
            </button>
          )}
        </aside>
      </div>
      <footer className="page-footer">Build a form that works for everyone.</footer>
    </main>
  )
}

export default App
