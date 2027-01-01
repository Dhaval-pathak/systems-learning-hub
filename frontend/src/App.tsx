import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LayoutShell } from './components/LayoutShell';
import { SimulatorsPanel } from './components/SimulatorsPanel';
import { CourseOverviewPage } from './pages/CourseOverviewPage';
import { CoursesPage } from './pages/CoursesPage';
import { ModuleLessonPage } from './pages/ModuleLessonPage';
import { ProgressPage } from './pages/ProgressPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<LayoutShell />}>
          <Route path="/" element={<CoursesPage />} />
          <Route path="/courses/:courseId" element={<CourseOverviewPage />} />
          <Route path="/courses/:courseId/learn/:sectionId" element={<ModuleLessonPage />} />
          <Route path="/progress" element={<ProgressPage />} />
          <Route path="/tools" element={<SimulatorsPanel />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
