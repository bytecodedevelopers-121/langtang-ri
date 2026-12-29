"use client";

import { CircleCheck, Lightbulb, Upload } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { captchaToken } from "@/components/forms/Captcha";
import { CheckedForm } from "@/components/forms/CheckedForm";
import { FieldProblem } from "@/components/forms/FieldProblem";
import { Field, SelectInput, TextArea, TextInput, tintedFields } from "@/components/forms/fields";
import { FormSaved } from "@/components/forms/FormSaved";
import { SubmitButton } from "@/components/forms/SubmitButton";
import { routes } from "@/config/routes";
import { sendAlbum } from "@/features/albums/api/send-album";
import { AlbumPreview } from "./AlbumPreview";
import { PhotoPicker, type AlbumPhoto } from "./PhotoPicker";
import { UploadCard } from "./UploadCard";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const TIPS = [
  "Upload 3 to 10 landscape or portrait photos from different days of your trek.",
  "Add a short note with the pass, village, or elevation for each image.",
  "Include a group photo with your Langtang Ri guide or porters if you have one.",
];
const EMPTY = { name: "", country: "", trekName: "", month: "", year: "", story: "" };

/** `thisYear` comes from the server, so that both sides list the same years. */
export function AlbumForm({ thisYear }: { thisYear: number }) {
  const [values, setValues] = useState(EMPTY);
  const [photos, setPhotos] = useState<AlbumPhoto[]>([]);
  const [isReading, setIsReading] = useState(false);
  const [state, setState] = useState<"filling" | "sending" | "sent">("filling");
  const [error, setError] = useState("");

  // Lets go of the photos when leaving the page.
  const latest = useRef(photos);
  useEffect(() => {
    latest.current = photos;
  }, [photos]);
  useEffect(() => () => latest.current.forEach(({ url }) => URL.revokeObjectURL(url)), []);

  const field = (name: keyof typeof EMPTY) => ({
    name,
    value: values[name],
    onChange: ({ target }: { target: { value: string } }) => setValues((current) => ({ ...current, [name]: target.value })),
  });
  const { month, year, ...text } = values;
  const album = { ...text, trekMonth: month && year ? `${year}-${month}` : "" };

  /** Said here because the browser can't check it. */
  const mistake = () => {
    if (isReading) return "Your photos are still being added. Please try again in a moment.";
    if (photos.length === 0) return "Please add at least one photo.";
    return album.trekMonth && Date.parse(`${album.trekMonth}-01`) > Date.now() ? "The trek month is in the future. Please check it." : "";
  };

  const submit = async (form: FormData) => {
    if (state === "sending") return false;
    const problem = mistake();
    if (problem) {
      setError(problem);
      return false;
    }
    setState("sending");
    setError("");
    const result = await sendAlbum({ ...album, photos, captchaToken: captchaToken(form) });
    if ("error" in result) setError(result.error);
    setState("error" in result ? "filling" : "sent");
  };

  if (state === "sent") {
    return (
      <FormSaved title="Your album is with us" link={{ label: "Back to Home", href: routes.home }} className="rounded-3xl border border-[#e7d8d6] bg-white p-6 sm:p-10">
        <p className="mx-auto mt-4 max-w-md leading-[26px]">Thank you for sharing your trek. We look at every album before it goes on the website.</p>
      </FormSaved>
    );
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,555fr)_minmax(0,393fr)]">
      <CheckedForm onSubmit={submit} className={`${tintedFields} space-y-8`}>
        <UploadCard number={1} title="Trekker & Trek Information" description="Tell us who you are and which trail you completed.">
          <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
            <Field label="Your Name" htmlFor="name" required>
              <TextInput id="name" {...field("name")} required maxLength={100} autoComplete="name" />
            </Field>
            <Field label="Country / City" htmlFor="country">
              <TextInput id="country" {...field("country")} maxLength={100} autoComplete="country-name" />
            </Field>
            <Field label="Trek Name" htmlFor="trek-name" required>
              <TextInput id="trek-name" {...field("trekName")} required maxLength={100} />
            </Field>
            <Field label="Trek Month & Year" htmlFor="month">
              <div className="flex gap-2">
                <SelectInput id="month" {...field("month")} required={!!year} className="min-w-0 grow">
                  <option value="">Month</option>
                  {MONTHS.map((label, index) => <option key={label} value={String(index + 1).padStart(2, "0")}>{label}</option>)}
                </SelectInput>
                <SelectInput aria-label="Trek year" {...field("year")} required={!!month} className="w-[96px] shrink-0">
                  <option value="">Year</option>
                  {Array.from({ length: 20 }, (_, index) => <option key={index}>{thisYear - index}</option>)}
                </SelectInput>
              </div>
              <FieldProblem name="year" />
            </Field>
            <Field label="Short Trek Description" htmlFor="story" required className="sm:col-span-2">
              <TextArea id="story" {...field("story")} required rows={4} maxLength={600} />
            </Field>
          </div>
        </UploadCard>
        <UploadCard number={2} title="Upload Trek Photos & Notes" description="Select multiple images and add a short description for each photo.">
          <PhotoPicker photos={photos} onChange={setPhotos} isReading={isReading} onReadingChange={setIsReading} />
          <p className="mt-6 mb-4 border-t border-[#e7d8d6] pt-4 text-xs leading-5">
            Your album will be reviewed before it shows in our Trekker Gallery. By sending it, you confirm that the photos are yours and that we may show them on our website.
          </p>
          <SubmitButton isSending={state === "sending"} sending="Sending your photos…" error={error} icon={<Upload aria-hidden="true" strokeWidth={1.5} className="size-5" />}>Submit Trek Album</SubmitButton>
        </UploadCard>
      </CheckedForm>
      <aside className="space-y-6 lg:sticky lg:top-[94px]">
        <AlbumPreview {...album} photos={photos} />
        <section aria-labelledby="album-tips" className="rounded-3xl border border-[#e7d8d6] bg-blush p-6">
          <h2 id="album-tips" className="flex items-center gap-1.5 text-lg text-ink"><Lightbulb aria-hidden="true" strokeWidth={1.5} className="size-5 text-brand" />Tips for a Great Trek Album</h2>
          <ul className="mt-3 space-y-3 text-xs leading-4">
            {TIPS.map((tip) => <li key={tip} className="flex gap-2"><CircleCheck aria-hidden="true" strokeWidth={1.5} className="size-4 shrink-0 text-brand" />{tip}</li>)}
          </ul>
        </section>
      </aside>
    </div>
  );
}
