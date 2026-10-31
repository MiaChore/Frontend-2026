import { useCallback, useEffect, useRef, useState } from 'react';
import type { Presentation } from '../types/presentation.js';
import { createPdfSlide } from '../utils/createPdfSlide.js';

function usePdfExport() {
  const exportHost = useRef<HTMLDivElement | null>(null);
  const exporting = useRef(false);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const host = document.createElement('div');
    Object.assign(host.style, {
      position: 'fixed', left: '-10000px', top: '0', width: '960px', pointerEvents: 'none',
    });
    host.setAttribute('aria-hidden', 'true');
    exportHost.current = host;
    document.body.append(host);

    return () => {
      exportHost.current = null;
      host.remove();
    };
  }, []);

  const exportToPdf = useCallback(async (presentation: Presentation): Promise<void> => {
    const host = exportHost.current;
    if (!host || exporting.current) return;
    if (presentation.slides.length === 0) {
      setError('Нет слайдов для экспорта.');
      return;
    }

    exporting.current = true;
    setIsExporting(true);
    setError(null);

    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import('html2canvas'), import('jspdf'),
      ]);
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'pt', format: [960, 540], compress: true });
      pdf.setProperties({ title: presentation.name });

      for (let index = 0; index < presentation.slides.length; index++) {
        const page = await createPdfSlide(presentation.slides[index]);
        if (exportHost.current !== host) return;
        host.append(page);

        try {
          await document.fonts.ready;
          if (exportHost.current !== host) return;
          const canvas = await html2canvas(page, {
            width: 960, height: 540, scale: 2, backgroundColor: null,
            useCORS: true, logging: false,
          });
          if (exportHost.current !== host) return;
          if (index > 0) pdf.addPage([960, 540], 'landscape');
          pdf.addImage(canvas, 'PNG', 0, 0, 960, 540);
        } finally {
          page.remove();
        }
      }

      pdf.save(`${presentation.name || 'Презентация'}.pdf`);
    } catch {
      if (exportHost.current === host) {
        setError('Не удалось экспортировать презентацию в PDF. Проверьте изображения и повторите попытку.');
      }
    } finally {
      exporting.current = false;
      if (exportHost.current === host) setIsExporting(false);
    }
  }, []);

  return { exportToPdf, isExporting, error };
}

export { usePdfExport };
