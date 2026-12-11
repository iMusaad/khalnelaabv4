"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import CopyButton from "@/components/CopyButton";
import type { StreamLink } from "@/lib/streamStore";

const DURATIONS = [
  { days: 1, label: "يوم" },
  { days: 3, label: "3 أيام" },
  { days: 7, label: "أسبوع" },
];

const dateFormat = new Intl.DateTimeFormat("ar-SA", {
  dateStyle: "medium",
  timeStyle: "short",
});

function streamUrl(token: string) {
  return `${window.location.origin}/stream/${token}`;
}

export default function AdminStreams({ password }: { password: string }) {
  const [streams, setStreams] = useState<StreamLink[] | null>(null);
  const [created, setCreated] = useState<StreamLink | null>(null);
  const [days, setDays] = useState(1);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const send = useCallback(
    async (payload: Record<string, unknown>) => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch("/api/admin/streams", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password, ...payload }),
        });

        const data = (await response.json().catch(() => null)) as {
          streams?: StreamLink[];
          created?: StreamLink | null;
        } | null;

        if (response.ok && data?.streams) {
          setStreams(data.streams);

          if (data.created) {
            setCreated(data.created);
          }
        } else {
          setError("روابط البث غير متاحة الحين");
        }
      } catch {
        setError("صار خطأ، جرّب مرة ثانية");
      }

      setLoading(false);
    },
    [password],
  );

  useEffect(() => {
    void send({});
  }, [send]);

  function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreated(null);
    void send({ action: "create", days, note }).then(() => setNote(""));
  }

  return (
    <div className="space-y-4">
      <form
        onSubmit={handleCreate}
        className="space-y-4 rounded-2xl bg-[#221a3f] p-4 shadow-[0_5px_0_#140f29] sm:p-5"
      >
        <div>
          <h2 className="text-lg font-black text-white">رابط بث</h2>
          <p className="mt-1 text-sm font-bold leading-relaxed text-white/60">
            يفتحه المذيع مرة وحدة على جهازه، وتطلع له أسئلة خاصة بالبث في السيرة
            والسعودية والكورة والجغرافيا وخمن الكلمة ولف وخمن وخمن المثل ووش
            علمك؟. يحتاج معه كود هدية عشان تنفتح له الألعاب.
          </p>
        </div>

        <fieldset>
          <legend className="mb-1.5 text-sm font-black text-white/70">
            مدة الرابط
          </legend>

          <div className="flex flex-wrap gap-1.5">
            {DURATIONS.map((option) => (
              <button
                key={option.days}
                type="button"
                aria-pressed={days === option.days}
                onClick={() => setDays(option.days)}
                className={`rounded-lg px-3 py-2 text-sm font-black transition-colors ${
                  days === option.days
                    ? "bg-[#ffc23d] text-[#241339]"
                    : "bg-[#15102b] text-white/65 hover:text-white"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </fieldset>

        <label className="block">
          <span className="mb-1.5 block text-sm font-black text-white/70">
            لمين؟ (اختياري)
          </span>
          <input
            value={note}
            maxLength={80}
            onChange={(event) => setNote(event.target.value)}
            placeholder="مثلاً: اسم المذيع"
            className="h-11 w-full rounded-xl bg-[#15102b] px-3 text-base font-bold text-white outline-none ring-1 ring-white/10 placeholder:text-white/30 focus:ring-2 focus:ring-[#ffc23d]"
          />
        </label>

        <button
          type="submit"
          disabled={loading || streams === null}
          className="btn-primary w-full py-3"
        >
          سوّ رابط بث
        </button>

        {created && (
          <div className="space-y-2 rounded-xl bg-[#15102b] p-4 text-center">
            <p
              dir="ltr"
              className="select-all break-all text-base font-black text-[#ffc23d]"
            >
              {streamUrl(created.token)}
            </p>
            <CopyButton text={streamUrl(created.token)} label="انسخ الرابط" />
          </div>
        )}
      </form>

      {error && (
        <p className="rounded-2xl bg-[#221a3f] p-4 text-center text-sm font-bold text-[#ff7a7f]">
          {error}
        </p>
      )}

      {streams && streams.length > 0 && (
        <ul className="space-y-2">
          {streams.map((stream) => (
            <li
              key={stream.token}
              className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl bg-[#221a3f] px-4 py-3"
            >
              <span className="text-sm font-black text-white">
                {stream.note || "بدون اسم"}
              </span>

              <span className="text-sm font-bold text-white/55">
                ينتهي {dateFormat.format(new Date(stream.expiresAt))}
              </span>

              <div className="w-full sm:w-36">
                <CopyButton
                  text={streamUrl(stream.token)}
                  label="انسخ الرابط"
                />
              </div>

              <button
                type="button"
                onClick={() =>
                  void send({ action: "delete", token: stream.token })
                }
                disabled={loading}
                className="ms-auto rounded-lg px-3 py-1 text-sm font-black text-[#ff7a7f] hover:bg-white/5"
              >
                حذف
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
