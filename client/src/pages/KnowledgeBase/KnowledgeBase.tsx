import { useEffect, useState } from "react";
import UploadArea from "../../components/UploadArea/UploadArea";
import { getDocuments } from "../../utils/api";
import type { KnowledgeDoc } from "../../utils/api";
import closeIcon from "../../assets/close.svg";
import "./KnowledgeBase.css";

export default function KnowledgeBase() {
  const [documents, setDocuments] = useState<KnowledgeDoc[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getDocuments();
        const fetchedDocuments = res.data || [];
        setDocuments((currentDocuments) => {
          const fetchedIds = new Set(fetchedDocuments.map((doc) => doc._id));
          return [
            ...currentDocuments.filter((doc) => !fetchedIds.has(doc._id)),
            ...fetchedDocuments,
          ];
        });
      } catch {
        setError("Failed to load documents.");
      } finally {
        setIsLoading(false);
      }
    };

    load();
  }, []);

  const handleFileSelect = (file: File) => {
    const newDoc: KnowledgeDoc = {
      _id: Date.now().toString(),
      title: file.name,
      fileName: file.name,
      userId: "local",
      createdAt: new Date().toISOString(),
    };
    // Add the new doc to the front of documents
    setDocuments((prev) => [newDoc, ...prev]);
  };

  return (
    <div className="knowledge-base">
      <h1 className="knowledge-base__title">Manage Your Knowledge Base</h1>

      <section className="knowledge-base__content">
        <p className="knowledge-base__label">Upload documents (PDF)</p>

        <UploadArea onFileSelect={handleFileSelect} />

        <div className="knowledge-base__library">
          {isLoading && (
            <p className="knowledge-base__status">Loading...</p>
          )}

          {!isLoading && error && (
            <p className="knowledge-base__status knowledge-base__status_type_error">
              {error}
            </p>
          )}

          {!isLoading && !error && documents.length === 0 && (
            <p className="knowledge-base__status">No documents yet.</p>
          )}

          {!isLoading && !error && documents.length > 0 && (
            <ul className="knowledge-base__list">
              {documents.map((doc) => (
                <li key={doc._id} className="knowledge-base__item">
                  <span className="knowledge-base__file-name">{doc.fileName}</span>
                  <button
                    type="button"
                    className="knowledge-base__delete-button"
                    aria-label={`Delete ${doc.fileName}`}
                    onClick={() =>
                      setDocuments((currentDocuments) =>
                        currentDocuments.filter(
                          (currentDoc) => currentDoc._id !== doc._id,
                        ),
                      )
                    }
                  >
                    <img src={closeIcon} alt="" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <button type="button" className="knowledge-base__save-button">
          Save
        </button>
      </section>
    </div>
  );
}
