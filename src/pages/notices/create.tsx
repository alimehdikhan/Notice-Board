import Layout from "@/components/Layout";
import NoticeForm from "@/components/NoticeForm";
import Link from "next/link";

export default function CreateNotice() {
  return (
    <Layout
      title="Create Notice — Notice Board"
      description="Create a new notice for the notice board."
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
          <li className="text-white font-medium">Create</li>
        </ol>
      </nav>

      {/* Form Container */}
      <div className="max-w-2xl mx-auto">
        <div className="mb-8 animate-fade-in">
          <h2 className="text-3xl font-bold text-white mb-2">Create Notice</h2>
          <p className="text-surface-400">
            Fill in the details below to create a new notice.
          </p>
        </div>

        <div className="glass rounded-2xl p-6 sm:p-8">
          <NoticeForm />
        </div>
      </div>
    </Layout>
  );
}
