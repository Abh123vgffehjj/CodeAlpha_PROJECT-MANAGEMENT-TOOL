import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getProject, updateProject } from '../services/projectService';
import ProjectForm from '../components/projects/ProjectForm';
import Spinner from '../components/ui/Spinner';
import { getErrorMessage } from '../utils/helpers';

const EditProject = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getProject(id)
      .then(({ data }) => setProject(data.project))
      .catch(() => {
        toast.error('Project not found');
        navigate('/projects');
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (formData) => {
    setSaving(true);
    try {
      await updateProject(id, formData);
      toast.success('Project updated!');
      navigate(`/projects/${id}`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
    setSaving(false);
  };

  if (loading) return <Spinner center />;

  return (
    <div className="max-w-xl mx-auto">
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link to="/projects" className="hover:text-blue-600">Projects</Link>
        <span>/</span>
        <Link to={`/projects/${id}`} className="hover:text-blue-600">{project?.name}</Link>
        <span>/</span>
        <span className="text-gray-800">Edit</span>
      </div>

      <div className="card">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Edit Project</h2>
        <ProjectForm
          defaultValues={{ name: project?.name, description: project?.description }}
          onSubmit={handleSubmit}
          loading={saving}
          submitLabel="Save Changes"
        />
      </div>
    </div>
  );
};

export default EditProject;
