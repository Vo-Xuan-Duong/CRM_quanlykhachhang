import React from "react";
import { Loader2, Plus } from "lucide-react";
import "./RepairTicketsEnhanced.css";
import "./RepairTicketsAnimations.css";

// Components
import RepairTicketsHeader from "./components/RepairTicketsHeader";
import RepairTicketsTable from "./components/RepairTicketsTable";
import RepairTicketsGrid from "./components/RepairTicketsGrid";
import RepairTicketsPagination from "./components/RepairTicketsPagination";
import RepairTicketModal from "./components/RepairTicketModal";
import RepairTicketDetailNew from "./RepairTicketDetailNew";

// Hooks
import { useRepairTickets } from "./hooks/useRepairTickets";

// Styles
import "./RepairTickets.css";

export default function RepairTickets() {
  const {
    // State
    items,
    total,
    page,
    size,
    loading,
    searchQuery,
    status,
    dateFrom,
    dateTo,
    isGridView,
    modalOpen,
    modalMode,
    form,
    saving,
    detailOpen,
    selectedTicketId,
    custKeyword,
    custResults,
    custLoading,
    techs,
    totalCost,
    
    // Setters
    setPage,
    setSize,
    setSearchQuery,
    setStatus,
    setDateFrom,
    setDateTo,
    setIsGridView,
    setForm,
    setCustKeyword,
    
    // Actions
    fetchData,
    openCreateModal,
    openEditModal,
    openDetailModal,
    closeModal,
    closeDetailModal,
    saveForm,
    deleteItem,
    markDone,
  } = useRepairTickets();

  return (
    <div className="rt-page">
      {/* Header */}
      <div className="rt-header">
        <RepairTicketsHeader
          onCreateNew={openCreateModal}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          status={status}
          onStatusChange={setStatus}
          dateFrom={dateFrom}
          onDateFromChange={setDateFrom}
          dateTo={dateTo}
          onDateToChange={setDateTo}
          isGridView={isGridView}
          onToggleView={() => setIsGridView(v => !v)}
          onRefresh={fetchData}
          onResetPage={() => setPage(0)}
        />
      </div>

      {/* Content */}
      <div className="rt-content">
        {loading ? (
          <div className="rt-loading">
            <Loader2 className="spin" /> Đang tải...
          </div>
        ) : items.length === 0 ? (
          <div className="rt-empty">
            <div className="art" />
            <h3>Chưa có phiếu sửa chữa</h3>
            <p>Hãy tạo mới một phiếu để bắt đầu quy trình tiếp nhận.</p>
            <button className="btn btn-primary" onClick={openCreateModal}>
              <Plus size={16} /> Tạo phiếu
            </button>
          </div>
        ) : isGridView ? (
          <RepairTicketsGrid
            items={items}
            onView={openDetailModal}
            onEdit={openEditModal}
            onDelete={deleteItem}
            onMarkDone={markDone}
          />
        ) : (
          <RepairTicketsTable
            items={items}
            onView={openDetailModal}
            onEdit={openEditModal}
            onDelete={deleteItem}
            onMarkDone={markDone}
          />
        )}

        {/* Pagination */}
        {items.length > 0 && (
          <RepairTicketsPagination
            total={total}
            page={page}
            size={size}
            onPageChange={setPage}
            onSizeChange={setSize}
          />
        )}
      </div>

      {/* Modal Form */}
      <RepairTicketModal
        open={modalOpen}
        mode={modalMode}
        form={form}
        saving={saving}
        custKeyword={custKeyword}
        custResults={custResults}
        custLoading={custLoading}
        techs={techs}
        totalCost={totalCost}
        onClose={closeModal}
        onSubmit={saveForm}
        onFormChange={setForm}
        onCustKeywordChange={setCustKeyword}
      />

      {/* Detail Modal */}
      {detailOpen && (
        <RepairTicketDetailNew
          ticketId={selectedTicketId}
          onClose={closeDetailModal}
          onEdit={(id) => {
            closeDetailModal();
            openEditModal(id);
          }}
        />
      )}
    </div>
  );
}
