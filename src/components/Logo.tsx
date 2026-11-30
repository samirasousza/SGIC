import logoUeaDark from "../assets/logo-uea-dark.png";
import logoUeaLight from "../assets/logo-eua-light.png";

export function Logo({
  compact = false,
  dark = false,
}: {
  compact?: boolean;
  dark?: boolean;
}) {
  const logo = dark ? logoUeaDark : logoUeaLight;
  const textColor = dark ? "text-[#1c2240]" : "text-white";

  return (
    <div className="flex items-center gap-3">
      <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl shadow-sm">
        <img
          src={logo}
          alt="Logo da Universidade do Estado do Amazonas"
          className="h-full w-full object-contain p-1"
        />
      </div>

      {!compact && (
        <div className={`flex flex-col ${textColor}`}>
          <strong className="font-heading text-xl font-bold leading-tight tracking-tight">
            SGIC
          </strong>
        </div>
      )}
    </div>
  );
}
