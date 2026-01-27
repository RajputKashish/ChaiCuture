import { useState, useEffect, useRef, useCallback } from 'react';
import { DataTable, type DataTablePageEvent, type DataTableSelectionMultipleChangeEvent } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { OverlayPanel } from 'primereact/overlaypanel';
import { InputNumber } from 'primereact/inputnumber';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Checkbox } from 'primereact/checkbox';

import type { Artwork } from './types';
import { fetchArtworks, PAGE_SIZE } from './api';
import './App.css';

function App() {
  // Data state
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [first, setFirst] = useState(0);

  // Selection state - count-based approach for persistent selection
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [deselectedIds, setDeselectedIds] = useState<Set<number>>(new Set());
  const [selectAllCount, setSelectAllCount] = useState(0);

  // Refs
  const overlayRef = useRef<OverlayPanel>(null);
  const [customSelectCount, setCustomSelectCount] = useState<number | null>(null);

  // Fetch artworks when page changes
  const loadArtworks = useCallback(async (page: number) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetchArtworks(page);
      setArtworks(response.data);
      setTotalRecords(response.pagination.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load artworks');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadArtworks(currentPage);
  }, [currentPage, loadArtworks]);

  // Calculate which rows should be selected based on our selection state
  const getSelectedRows = useCallback((): Artwork[] => {
    return artworks.filter((artwork) => {
      const globalIndex = (currentPage - 1) * PAGE_SIZE + artworks.indexOf(artwork);

      // Check if explicitly deselected
      if (deselectedIds.has(artwork.id)) {
        return false;
      }

      // Check if explicitly selected
      if (selectedIds.has(artwork.id)) {
        return true;
      }

      // Check if within selectAllCount range
      if (globalIndex < selectAllCount) {
        return true;
      }

      return false;
    });
  }, [artworks, currentPage, selectedIds, deselectedIds, selectAllCount]);

  // Handle page change
  const onPageChange = (event: DataTablePageEvent) => {
    setFirst(event.first);
    const newPage = Math.floor(event.first / PAGE_SIZE) + 1;
    setCurrentPage(newPage);
  };

  // Handle selection change
  const onSelectionChange = (event: DataTableSelectionMultipleChangeEvent<Artwork[]>) => {
    const newSelection = event.value;
    const currentSelection = getSelectedRows();

    // Find newly selected items
    const newlySelected = newSelection.filter(
      (item) => !currentSelection.some((s) => s.id === item.id)
    );

    // Find newly deselected items
    const newlyDeselected = currentSelection.filter(
      (item) => !newSelection.some((s) => s.id === item.id)
    );

    // Update state
    const newSelectedIds = new Set(selectedIds);
    const newDeselectedIds = new Set(deselectedIds);

    newlySelected.forEach((item) => {
      newSelectedIds.add(item.id);
      newDeselectedIds.delete(item.id);
    });

    newlyDeselected.forEach((item) => {
      newSelectedIds.delete(item.id);
      // Only add to deselectedIds if the item was selected via selectAllCount
      const globalIndex = (currentPage - 1) * PAGE_SIZE + artworks.indexOf(item);
      if (globalIndex < selectAllCount) {
        newDeselectedIds.add(item.id);
      }
    });

    setSelectedIds(newSelectedIds);
    setDeselectedIds(newDeselectedIds);
  };

  // Handle custom row selection
  const handleCustomSelect = () => {
    if (customSelectCount && customSelectCount > 0) {
      // Reset individual selections and set the count
      setSelectedIds(new Set());
      setDeselectedIds(new Set());
      setSelectAllCount(customSelectCount);
      overlayRef.current?.hide();
    }
  };

  // Calculate total selected count
  const getTotalSelectedCount = (): number => {
    let count = selectAllCount;

    // Add explicitly selected items (that aren't already in the selectAllCount range)
    selectedIds.forEach((id) => {
      const artwork = artworks.find((a) => a.id === id);
      if (artwork) {
        const globalIndex = (currentPage - 1) * PAGE_SIZE + artworks.indexOf(artwork);
        if (globalIndex >= selectAllCount) {
          count++;
        }
      }
    });

    // We need to track selected items that we can't see on current page
    // For simplicity, we count what we can verify
    count += Array.from(selectedIds).filter((id) => {
      const onCurrentPage = artworks.some((a) => a.id === id);
      if (onCurrentPage) return false;
      return true; // Assume items not on current page are still selected
    }).length;

    // Subtract deselected items
    count -= deselectedIds.size;

    return Math.max(0, count);
  };

  // Check if all rows on current page are selected
  const isAllCurrentPageSelected = (): boolean => {
    return artworks.every((artwork) => {
      const globalIndex = (currentPage - 1) * PAGE_SIZE + artworks.indexOf(artwork);

      if (deselectedIds.has(artwork.id)) return false;
      if (selectedIds.has(artwork.id)) return true;
      if (globalIndex < selectAllCount) return true;

      return false;
    });
  };

  // Toggle all on current page
  const toggleAllCurrentPage = () => {
    const allSelected = isAllCurrentPageSelected();
    const newSelectedIds = new Set(selectedIds);
    const newDeselectedIds = new Set(deselectedIds);

    if (allSelected) {
      // Deselect all on current page
      artworks.forEach((artwork) => {
        const globalIndex = (currentPage - 1) * PAGE_SIZE + artworks.indexOf(artwork);
        newSelectedIds.delete(artwork.id);
        if (globalIndex < selectAllCount) {
          newDeselectedIds.add(artwork.id);
        }
      });
    } else {
      // Select all on current page
      artworks.forEach((artwork) => {
        newSelectedIds.add(artwork.id);
        newDeselectedIds.delete(artwork.id);
      });
    }

    setSelectedIds(newSelectedIds);
    setDeselectedIds(newDeselectedIds);
  };

  // Custom header with checkbox and dropdown trigger
  const selectionHeader = (
    <div className="custom-header-checkbox">
      <Checkbox
        checked={isAllCurrentPageSelected()}
        onChange={toggleAllCurrentPage}
      />
      <i
        className="pi pi-chevron-down chevron-icon"
        onClick={(e) => overlayRef.current?.toggle(e)}
      />
    </div>
  );

  if (error) {
    return (
      <div className="app-container">
        <div className="error-message">
          <p>Error: {error}</p>
          <Button label="Retry" onClick={() => loadArtworks(currentPage)} />
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Art Institute of Chicago Collection</h1>
        <p>Browse and select artworks from the collection</p>
      </header>

      {/* Selection Info Bar */}
      <div className="selection-info">
        <span>{getTotalSelectedCount()} row(s) selected</span>
        {getTotalSelectedCount() > 0 && (
          <Button
            label="Clear Selection"
            size="small"
            severity="secondary"
            text
            onClick={() => {
              setSelectedIds(new Set());
              setDeselectedIds(new Set());
              setSelectAllCount(0);
            }}
          />
        )}
      </div>

      {/* Custom Selection Overlay */}
      <OverlayPanel ref={overlayRef} showCloseIcon>
        <div className="selection-overlay">
          <h4>Select rows across all pages</h4>
          <div className="input-group">
            <InputNumber
              value={customSelectCount}
              onValueChange={(e) => setCustomSelectCount(e.value ?? null)}
              min={1}
              max={totalRecords}
              placeholder="Enter count"
            />
            <Button label="Submit" onClick={handleCustomSelect} size="small" />
          </div>
        </div>
      </OverlayPanel>

      {/* DataTable */}
      <DataTable
        value={artworks}
        selection={getSelectedRows()}
        onSelectionChange={onSelectionChange}
        dataKey="id"
        paginator
        lazy
        first={first}
        rows={PAGE_SIZE}
        totalRecords={totalRecords}
        onPage={onPageChange}
        loading={loading}
        tableStyle={{ minWidth: '60rem' }}
        paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport"
        currentPageReportTemplate="Showing {first} to {last} of {totalRecords} artworks"
        selectionMode="multiple"
      >
        <Column
          selectionMode="multiple"
          header={selectionHeader}
          headerStyle={{ width: '4rem' }}
        />
        <Column field="title" header="Title" sortable style={{ minWidth: '16rem' }} />
        <Column field="place_of_origin" header="Place of Origin" style={{ minWidth: '10rem' }} />
        <Column field="artist_display" header="Artist" style={{ minWidth: '12rem' }} />
        <Column field="inscriptions" header="Inscriptions" style={{ minWidth: '12rem' }} />
        <Column
          field="date_start"
          header="Date Start"
          style={{ minWidth: '8rem' }}
          body={(rowData: Artwork) => rowData.date_start ?? 'N/A'}
        />
        <Column
          field="date_end"
          header="Date End"
          style={{ minWidth: '8rem' }}
          body={(rowData: Artwork) => rowData.date_end ?? 'N/A'}
        />
      </DataTable>

      {loading && (
        <div className="loading-overlay">
          <ProgressSpinner />
        </div>
      )}
    </div>
  );
}

export default App;
