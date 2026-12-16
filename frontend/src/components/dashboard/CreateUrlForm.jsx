
import { Loader2, Plus } from "lucide-react";

function CreateUrlForm({
  form,
  setForm,
  minExpirationDate,
  creating,
  onSubmit,
}) {
  return (
    <section className="create-section">
      <div className="section-heading">
        <div>
          <h2>Create a short link</h2>
          <p>Turn a long URL into a short, shareable link.</p>
        </div>

        <span className="section-heading-icon">
          <Plus size={20} />
        </span>
      </div>

      <form className="create-url-form" onSubmit={onSubmit}>
        <div className="form-field">
          <label htmlFor="originalUrl">Destination URL *</label>

          <input
            id="originalUrl"
            type="url"
            placeholder="https://example.com/your-long-url"
            value={form.originalUrl}
            onChange={(e) =>
              setForm({ ...form, originalUrl: e.target.value })
            }
            required
          />
        </div>

        <div className="form-row">
          <div className="form-field">
            <label htmlFor="customAlias">
              Custom alias (optional)
            </label>

            <input
              id="customAlias"
              type="text"
              placeholder="my-custom-link"
              value={form.customAlias}
              onChange={(e) =>
                setForm({ ...form, customAlias: e.target.value })
              }
            />
          </div>

          <div className="form-field">
            <label htmlFor="expiresAt">
              Expiration date (optional)
            </label>

            <input
              id="expiresAt"
              type="datetime-local"
              value={form.expiresAt}
              onChange={(e) =>
                setForm({ ...form, expiresAt: e.target.value })
              }
              min={minExpirationDate}
            />
          </div>
        </div>

        <button
          className="create-button"
          type="submit"
          disabled={creating}
        >
          {creating ? (
            <>
              <Loader2 size={18} className="spin" />
              Creating...
            </>
          ) : (
            <>
              <Plus size={18} />
              Create short link
            </>
          )}
        </button>
      </form>
    </section>
  );
}

export default CreateUrlForm;
