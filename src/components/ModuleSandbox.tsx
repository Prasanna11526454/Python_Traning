import { Lesson } from '@/src/types/curriculum';
import { FundamentalsTraceSandbox } from './sandboxes/FundamentalsTraceSandbox';
import { OopServerSandbox } from './sandboxes/OopServerSandbox';
import { VenvLogSandbox } from './sandboxes/VenvLogSandbox';
import { PandasExcelSandbox } from './sandboxes/PandasExcelSandbox';
import { NumpyMetricsSandbox } from './sandboxes/NumpyMetricsSandbox';
import { FlaskApiSandbox } from './sandboxes/FlaskApiSandbox';
import { SqlExcelPipelineSandbox } from './sandboxes/SqlExcelPipelineSandbox';
import { ChartsLabSandbox } from './sandboxes/ChartsLabSandbox';

export function ModuleSandbox({ lesson }: { lesson: Lesson }) {
  switch (lesson.sandboxType) {
    case 'fundamentals-trace':
      return <FundamentalsTraceSandbox />;
    case 'oop-server':
      return <OopServerSandbox />;
    case 'venv-cli':
      return <VenvLogSandbox />;
    case 'pandas-explorer':
      return <PandasExcelSandbox />;
    case 'numpy-metrics':
      return <NumpyMetricsSandbox />;
    case 'flask-api':
      return <FlaskApiSandbox />;
    case 'sql-pipeline':
      return <SqlExcelPipelineSandbox />;
    case 'charts-lab':
      return <ChartsLabSandbox />;
    default:
      return null;
  }
}
