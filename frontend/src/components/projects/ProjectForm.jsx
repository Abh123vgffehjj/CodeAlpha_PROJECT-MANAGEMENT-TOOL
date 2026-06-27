import { useForm } from 'react-hook-form';
import Spinner from '../ui/Spinner';

const ProjectForm = ({ defaultValues, onSubmit, loading, submitLabel = 'Save' }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Project Name <span className="text-red-500">*</span>
        </label>
        <input
          {...register('name', {
            required: 'Project name is required',
            minLength: { value: 2, message: 'Name must be at least 2 characters' },
          })}
          className="input-field"
          placeholder="e.g. Website Redesign"
        />
        {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <textarea
          {...register('description', {
            maxLength: { value: 500, message: 'Max 500 characters' },
          })}
          rows={3}
          className="input-field resize-none"
          placeholder="Describe your project..."
        />
        {errors.description && (
          <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>
        )}
      </div>

      <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2" disabled={loading}>
        {loading && <Spinner size="sm" />}
        {submitLabel}
      </button>
    </form>
  );
};

export default ProjectForm;
