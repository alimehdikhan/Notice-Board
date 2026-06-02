import { GetServerSideProps } from "next";
import Layout from "@/components/Layout";
import NoticeForm from "@/components/NoticeForm";
import Link from "next/link";
import type { Notice } from "@/components/NoticeCard";
import { prisma } from "@/lib/prisma";

interface EditNoticeProps {
  notice: Notice;
}

export const getServerSideProps: GetServerSideProps<EditNoticeProps> = async (context) => {
  const { id } = context.params!;
  const noticeId = parseInt(id as string, 10);

  if (isNaN(noticeId)) {
    return { notFound: true };
  }

  const notice = await prisma.notice.findUnique({
    where: { id: noticeId },
  });

  if (!notice) {
    return { notFound: true };
  }

  return {
    props: {
      notice: JSON.parse(JSON.stringify(notice)),
    },
  };
};

export default function EditNotice({ notice }: EditNoticeProps) {
  return (
    <Layout
      title={`Edit "${notice.title}" — Notice Board`}
      description={`Edit notice: ${notice.title}`}
    >
      {/* Breadcrumb */}
      <nav className="mb-6 animate-fade-in">
        <ol className="flex items-center gap-2 text-sm text-surface-400">
          <li>
            <Link href="/" className="hover:text-primary-400 transition-colors">
              Notices
            </Link>
          </li>
          <li>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </li>
          <li className="text-white font-medium">Edit</li>
        </ol>
      </nav>

      {/* Form Container */}
      <div className="max-w-2xl mx-auto">
        <div className="mb-8 animate-fade-in">
          <h2 className="text-3xl font-bold text-white mb-2">Edit Notice</h2>
          <p className="text-surface-400">
            Update the notice details below.
          </p>
        </div>

        <div className="glass rounded-2xl p-6 sm:p-8">
          <NoticeForm notice={notice} isEditing />
        </div>
      </div>
    </Layout>
  );
}
