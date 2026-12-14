import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App.jsx'

afterEach(cleanup)

describe('dynamic form', () => {
  it('renders the supported fields and starts with an empty JSON response', () => {
    render(<App />)

    expect(screen.getByLabelText('Full name')).toHaveAttribute('type', 'text')
    expect(screen.getByLabelText('Email address')).toHaveAttribute('type', 'email')
    expect(screen.getByLabelText('Department')).toBeInTheDocument()
    expect(screen.getByLabelText('Send me product updates')).toHaveAttribute('type', 'checkbox')
    expect(screen.getByLabelText('Submitted JSON')).toHaveTextContent('{}')
  })

  it.each([
    ['text', 'Text field 5'],
    ['email', 'Email field 5'],
    ['select', 'Dropdown field 5'],
    ['checkbox', 'Checkbox field 5'],
  ])('adds a %s field', async (type, label) => {
    const user = userEvent.setup()
    render(<App />)

    await user.selectOptions(screen.getByLabelText('Field type'), type)
    await user.click(screen.getByRole('button', { name: /add field/i }))

    expect(screen.getByLabelText(label)).toBeInTheDocument()
    expect(screen.getByText('5 fields')).toBeInTheDocument()
  })

  it('removes a field from the form', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Remove Email address' }))

    expect(screen.queryByLabelText('Email address')).not.toBeInTheDocument()
    expect(screen.getByText('3 fields')).toBeInTheDocument()
  })

  it('shows required-field validation messages and marks invalid controls', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: /submit form/i }))

    expect(screen.getByText('Full name is required.')).toBeInTheDocument()
    expect(screen.getByText('Email address is required.')).toBeInTheDocument()
    expect(screen.getByText('Department is required.')).toBeInTheDocument()
    expect(screen.getByLabelText('Full name')).toHaveAttribute('aria-invalid', 'true')
  })

  it('rejects malformed email addresses', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByLabelText('Full name'), 'Morgan Lee')
    await user.type(screen.getByLabelText('Email address'), 'not-an-email')
    await user.selectOptions(screen.getByLabelText('Department'), 'Design')
    await user.click(screen.getByRole('button', { name: /submit form/i }))

    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument()
    expect(screen.getByLabelText('Email address')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByText('Your response will appear here after you submit the form.')).toBeInTheDocument()
  })

  it('validates a required checkbox and clears its error when checked', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.selectOptions(screen.getByLabelText('Field type'), 'checkbox')
    await user.click(screen.getByRole('button', { name: /add field/i }))
    const checkboxField = screen.getByLabelText('Checkbox field 5').closest('.field-card')
    const requiredToggle = within(checkboxField).getByRole('checkbox', { name: 'Required' })
    await user.click(requiredToggle)
    await user.click(screen.getByRole('button', { name: /submit form/i }))

    expect(screen.getByText('Checkbox field 5 is required.')).toBeInTheDocument()
    await user.click(screen.getByLabelText('Checkbox field 5'))
    expect(screen.queryByText('Checkbox field 5 is required.')).not.toBeInTheDocument()
  })

  it('submits values as JSON and resets the inputs', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByLabelText('Full name'), 'Morgan Lee')
    await user.type(screen.getByLabelText('Email address'), 'morgan@example.com')
    await user.selectOptions(screen.getByLabelText('Department'), 'Engineering')
    await user.click(screen.getByLabelText('Send me product updates'))
    await user.click(screen.getByRole('button', { name: /submit form/i }))

    const output = screen.getByLabelText('Submitted JSON')
    expect(output).toHaveTextContent('"Full name": "Morgan Lee"')
    expect(output).toHaveTextContent('"Email address": "morgan@example.com"')
    expect(output).toHaveTextContent('"Department": "Engineering"')
    expect(output).toHaveTextContent('"Send me product updates": true')
    expect(screen.getByLabelText('Full name')).toHaveValue('')
    expect(screen.getByLabelText('Send me product updates')).not.toBeChecked()
    expect(screen.getByText('Your response was submitted successfully.')).toBeInTheDocument()
  })

  it('reset clears both validation feedback and submitted output', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByLabelText('Full name'), 'Morgan Lee')
    await user.type(screen.getByLabelText('Email address'), 'morgan@example.com')
    await user.selectOptions(screen.getByLabelText('Department'), 'Engineering')
    await user.click(screen.getByRole('button', { name: /submit form/i }))
    await user.click(screen.getByRole('button', { name: /reset form/i }))

    expect(screen.getByText('Your response will appear here after you submit the form.')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Full name')).toHaveValue('')
    expect(screen.getByLabelText('Submitted JSON')).toHaveTextContent('{}')
  })

  it('removes deleted fields from submitted JSON', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Remove Send me product updates' }))
    await user.type(screen.getByLabelText('Full name'), 'Morgan Lee')
    await user.type(screen.getByLabelText('Email address'), 'morgan@example.com')
    await user.selectOptions(screen.getByLabelText('Department'), 'Design')
    await user.click(screen.getByRole('button', { name: /submit form/i }))

    const output = screen.getByLabelText('Submitted JSON')
    expect(output).toHaveTextContent('"Full name": "Morgan Lee"')
    expect(output).not.toHaveTextContent('Send me product updates')
  })
})
