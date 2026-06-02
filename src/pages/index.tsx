import { useState } from "react";
import { GetServerSideProps } from "next";
import { useRouter } from "next/router";
import Layout from "@/components/Layout";
import NoticeCard from "@/components/NoticeCard";
import type { Notice } from "@/components/NoticeCard";
import ConfirmModal from "@/components/ConfirmModal";
import EmptyState from "@/components/EmptyState";
import { prisma } from "@/lib/prisma";

interface HomeProps {
  notices: Notice[];
}

export const getServerSideProps: GetServerSideProps<HomeProps> = async () => {
  const notices = await prisma.notice.findMany({
    orderBy: [
      { priority: "desc" },
      { publishDate: "desc" },
    ],
  });

  return {
    props: {
      notices: JSON.parse(JSON.stringify(notices)),
    },
  };
};

export default function Home({ notices }: HomeProps) {
  const router = useRouter();
  const [deleteTarget, setDeleteTarget] = useState<Notice | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteClick = (notice: Notice) => {
    setDeleteTarget(notice);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;

    setIsDeleting(true);
    try {
      const res = await fetch(`/api/notices/${deleteTarget.id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        router.replace(router.asPath);
      }
    } catch (error) {
      console.error("Failed to delete notice:", error);
    } finally {
      setIsDeleting(false);
      setDeleteTarget(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteTarget(null);
  };

  const urgentCount = notices.filter((n) => n.priority === "URGENT").length;
  const totalCount = notices.length;

  return (
    <Layout title="Notice Board — All Notices" description="View all notices, announcements, exam updates, and events.">
      {/* Page Header */}
      <div className="mb-8 animate-fade-in">
        <h2 className="text-3xl font-bold text-white mb-2">All Notices</h2>
        {totalCount > 0 && (
          <p className="text-surface-400">
            {totalCount} notice{totalCount !== 1 ? "s" : ""}
            {urgentCount > 0 && (
              <span className="text-red-400 ml-1">
                · {urgentCount} urgent
              </span>
            )}
          </p>
        )}
      </div>

      {/* Notice Grid */}
      {notices.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="notices-grid">
          {notices.map((notice, index) => (
            <NoticeCard
              key={notice.id}
              notice={notice}
              onDelete={handleDeleteClick}
              index={index}
            />
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Delete Notice"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        isLoading={isDeleting}
      />
    </Layout>
  );
}
