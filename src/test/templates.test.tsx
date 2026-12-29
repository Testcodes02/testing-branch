import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from '../App';

describe('task templates', () => {
  beforeEach(() => localStorage.clear());

  it('creates templates, keeps them after remount, and rejects empty required values', async () => {
    const { unmount } = render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Create template' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save template' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Template name and task title are required.');
    fireEvent.change(screen.getByLabelText('Template name'), { target: { value: 'Weekly planning' } });
    fireEvent.change(screen.getByLabelText('Task title'), { target: { value: 'Plan the week' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save template' }));
    await waitFor(() => expect(screen.getByText('Weekly planning')).toBeInTheDocument());
    unmount();
    render(<App />);
    expect(screen.getByText('Weekly planning')).toBeInTheDocument();
  });

  it('creates a normal task from a template using its local due-date offset', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Create template' }));
    fireEvent.change(screen.getByLabelText('Template name'), { target: { value: 'Tomorrow' } });
    fireEvent.change(screen.getByLabelText('Task title'), { target: { value: 'Review notes' } });
    fireEvent.change(screen.getByLabelText('Due date offset (days, optional)'), { target: { value: '1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save template' }));
    await waitFor(() => expect(screen.getByText('Tomorrow')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Use template' }));
    expect(screen.getByDisplayValue('Review notes')).toBeInTheDocument();
    const expected = new Date();
    expected.setDate(expected.getDate() + 1);
    const expectedDate = [expected.getFullYear(), String(expected.getMonth() + 1).padStart(2, '0'), String(expected.getDate()).padStart(2, '0')].join('-');
    expect(screen.getByDisplayValue(expectedDate)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Create Task' }));
    await waitFor(() => expect(screen.getAllByText('Review notes').length).toBeGreaterThan(0));
    expect(screen.getByText('Tomorrow')).toBeInTheDocument();
  });

  it('opens a save-as-template form prefilled from a task and supports delete', async () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole('button', { name: 'Save as template' })[0]);
    expect(screen.getAllByDisplayValue('Schedule dentist checkup')).toHaveLength(2);
    fireEvent.change(screen.getByLabelText('Template name'), { target: { value: 'Roadmap review' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save template' }));
    await waitFor(() => expect(screen.getByText('Roadmap review')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(screen.queryByText('Roadmap review')).not.toBeInTheDocument());
    expect(screen.getByText('Template deleted')).toBeInTheDocument();
  });
});
