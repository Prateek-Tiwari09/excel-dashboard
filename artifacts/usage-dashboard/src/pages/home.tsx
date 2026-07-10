import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadZone } from '@/components/upload-zone';
import { Dashboard } from '@/components/dashboard';
import { ParsedData } from '@/lib/parser';
import { processData, ProcessedAnalytics } from '@/lib/analytics';
import { BarChart2 } from 'lucide-react';

export function HomePage() {
  const [analytics, setAnalytics] = React.useState<ProcessedAnalytics | null>(null);
  const [isProcessing, setIsProcessing] = React.useState(false);

  const handleDataParsed = async (data: ParsedData) => {
    setIsProcessing(true);
    // Add artificial delay for perceived "crunching" polish
    await new Promise(resolve => setTimeout(resolve, 800));
    
    try {
      const processed = processData(data);
      setAnalytics(processed);
    } catch (e) {
      console.error(e);
      // Fallback or error handled in UploadZone ideally, but processData shouldn't generally fail
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setAnalytics(null);
  };

  return (
    <div className="min-h-[100dvh] w-full bg-background flex flex-col font-sans">
      <header className="h-16 border-b border-border bg-card flex items-center px-6 shrink-0 z-10 sticky top-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-primary text-primary-foreground flex items-center justify-center">
            <BarChart2 className="w-5 h-5" />
          </div>
          <span className="font-semibold text-lg tracking-tight">Lens</span>
          <span className="text-muted-foreground text-sm ml-2 hidden sm:inline-block">Product Analytics</span>
        </div>
      </header>

      <main className="flex-1 flex flex-col">
        <AnimatePresence mode="wait">
          {!analytics ? (
            <motion.div 
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="flex-1 flex items-center justify-center p-6"
            >
              <UploadZone onDataParsed={handleDataParsed} isProcessing={isProcessing} />
            </motion.div>
          ) : (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="flex-1"
            >
              <Dashboard analytics={analytics} onReset={handleReset} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
