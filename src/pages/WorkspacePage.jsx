
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';

import {
  AlertCircle,
  ArrowLeft,
  FileText
} from 'lucide-react';

import PageContainer from '../components/ui/PageContainer';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';

import MaterialPreview from '../components/workspace/MaterialPreview';
import ModeSelector from '../components/accessibility/ModeSelector';

import VisualMode from '../features/visual/VisualMode';
import HearingMode from '../features/hearing/HearingMode';
import LearningSupportMode from '../features/learning-support/LearningSupportMode';

import { getMaterialById } from '../services/materialService';


export default function WorkspacePage() {

  const { materialId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [activeMode, setActiveMode] = useState('visual');
  const [material, setMaterial] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [isLoading, setIsLoading] = useState(true);


  // Load material

  useEffect(() => {

    let cancelled = false;

    const loadMaterial = async () => {

      setIsLoading(true);
      setLoadError('');
      setMaterial(null);

      try {

        const response = await getMaterialById(materialId);

        if (!cancelled) {
          setMaterial(response.item);
        }

      } catch (error) {

        if (!cancelled) {
          setLoadError(error.message);
        }

      } finally {

        if (!cancelled) {
          setIsLoading(false);
        }

      }

    };

    loadMaterial();

    return () => {
      cancelled = true;
    };

  }, [materialId]);


  // Dashboard navigation

  const handleBack = () => {

    const dashboardPath = location.state?.dashboardPath;

    if (
      dashboardPath === '/teacher' ||
      dashboardPath === '/student'
    ) {
      navigate(dashboardPath);
      return;
    }

    const historyIndex = window.history.state?.idx;

    if (
      typeof historyIndex === 'number' &&
      historyIndex > 0
    ) {
      navigate(-1);
      return;
    }

    navigate('/');

  };


  // Loading state

  if (isLoading) {

    return (

      <main className="min-h-screen py-8">

        <PageContainer>

          <Card className="p-8 text-center">

            <p role="status">
              Loading your material...
            </p>

          </Card>

        </PageContainer>

      </main>

    );

  }


  // Error state

  if (loadError || !material) {

    return (

      <main className="min-h-screen bg-[#EAE0CC] py-8">

        <PageContainer>

          <Card
            role="alert"
            className="min-h-64 flex flex-col items-center justify-center text-center"
          >

            <AlertCircle
              size={32}
              className="mb-4 text-[#9A4A41]"
              aria-hidden="true"
            />

            <h1 className="text-2xl font-bold text-[#30484a]">
              Material not found
            </h1>

            <p className="mt-2 max-w-md text-[#536466]">

              {loadError ||
                'The requested material is unavailable.'}

            </p>

            <Button
              className="mt-5"
              icon={ArrowLeft}
              onClick={handleBack}
            >
              Back to dashboard
            </Button>

          </Card>

        </PageContainer>

      </main>

    );

  }


  const uploadedDate = new Date(
    material.createdAt
  ).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short'
  });


  return (

    <main className="min-h-screen bg-[#EAE0CC] py-6 sm:py-8">

      <PageContainer>

        {/* Workspace header */}

        <header className="mb-5">

          <Button
            variant="ghost"
            icon={ArrowLeft}
            onClick={handleBack}
            className="mb-3 -ml-2 px-3"
          >
            Back to dashboard
          </Button>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">

            <div className="min-w-0">

              <p className="text-xs font-bold uppercase tracking-wide text-[#798478]">
                Learning workspace
              </p>

              <h1 className="mt-1 break-words text-2xl font-bold text-[#30484a] sm:text-3xl">
                {material.title}
              </h1>

            </div>

            <div className="flex flex-wrap gap-2">

              <Badge variant="slate" icon={FileText}>
                {material.fileType}
              </Badge>

              <Badge
                variant={
                  material.status === 'ready'
                    ? 'sage'
                    : material.status === 'failed'
                      ? 'almond'
                      : 'olive'
                }
              >
                {material.status}
              </Badge>

            </div>

          </div>

        </header>


        {/* Material information */}

        <Card className="mb-5 p-4 sm:p-5">

          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

            <InfoItem
              label="Original file"
              value={material.fileName}
            />

            <InfoItem
              label="File type"
              value={`${material.fileType.toUpperCase()} · ${material.mimeType || 'MIME unknown'}`}
            />

            <InfoItem
              label="Upload date"
              value={uploadedDate}
            />

            <InfoItem
              label="Processing status"
              value={material.status}
            />

          </dl>

        </Card>


        {/* Accessibility workspace */}

        <div className="space-y-5">

          {/* Mode selector */}

          <Card className="p-4 sm:p-5">

            <h2 className="mb-3 text-lg font-bold text-[#30484a]">
              Accessibility modes
            </h2>

            <ModeSelector
              activeMode={activeMode}
              onModeChange={setActiveMode}
            />

          </Card>


          {/* Visual Mode */}

          {activeMode === 'visual' && (

            <Card className="p-4 sm:p-6">

              <VisualMode material={material} />

            </Card>

          )}


          {/* Hearing Mode */}

          {activeMode === 'hearing' && (

            <Card className="p-4 sm:p-6">

              <HearingMode material={material} />

            </Card>

          )}


          {/* Learning Support */}

          {activeMode === 'learning' && (

            <Card className="p-4 sm:p-6">

              <LearningSupportMode material={material} />

            </Card>

          )}


          {/* Expandable original material */}

          {activeMode !== 'hearing' && (

            <details className="rounded-xl border border-[#D8CEBC] bg-white p-4">

              <summary className="cursor-pointer font-semibold text-[#30484a]">
                View original material
              </summary>

              <div className="mt-4">

                <MaterialPreview material={material} />

              </div>

            </details>

          )}

        </div>

      </PageContainer>

    </main>

  );

}


function InfoItem({ label, value }) {

  return (

    <div className="min-w-0">

      <dt className="text-xs font-bold uppercase tracking-wide text-[#798478]">
        {label}
      </dt>

      <dd className="mt-1 break-words text-sm font-semibold text-[#30484a]">
        {value}
      </dd>

    </div>

  );

}
