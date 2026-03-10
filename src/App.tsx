import { useState, useMemo } from 'react';
import { Modal } from './components/Modal';
import { VirtualizedList } from './components/VirtualizedList';
import type { RecordItem } from './components/VirtualizedList';

// Helper to generate 2000 random records with 1-50 subrecords
const generateData = (): RecordItem[] => {
  const records: RecordItem[] = [];
  for (let i = 0; i < 2000; i++) {
    const subItemCount = Math.floor(Math.random() * 50) + 1; // 1 to 50
    const subItems = Array.from({ length: subItemCount }).map((_, j) => ({
      id: `${i}-${j}`,
      name: `Sub-record ${i + 1}.${j + 1} - Details data`,
    }));

    records.push({
      id: i,
      title: `Record Main Item ${i + 1} - System Entry logs`,
      subItems,
    });
  }
  return records;
};

function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const data = useMemo(() => generateData(), []);

  return (
    <div style={{ textAlign: 'center', padding: '2rem' }}>
      <h1 style={{ marginBottom: '1.5rem', fontWeight: 700, fontSize: '2.5rem' }}>
        Virtualized Accordion Data
      </h1>
      <p style={{ marginBottom: '2.5rem', color: 'var(--text-200)', maxWidth: '600px', margin: '0 auto 2.5rem' }}>
        A demonstration of a premium, zero-dependency virtualized list handling 2,000 top-level items with smooth accordion expansion.
      </p>

      <button
        className="btn-primary"
        onClick={() => setIsModalOpen(true)}
      >
        Open Data Explorer
      </button>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="2,000 Virtualized Records"
      >
        <VirtualizedList
          data={data}
          itemHeight={65}
          subItemHeight={40}
          visibleCount={10}
        />
      </Modal>
    </div>
  );
}

export default App;
