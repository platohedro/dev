import { useTranslation } from "react-i18next";

export function PaymentNotice() {
  const { t } = useTranslation();
  return (
    <p className="my-4 border-l-4 border-[#99CC33] bg-[#f4fadc] px-4 py-3 text-sm font-semibold text-[#003d7a]">
      {t("paymentNotice")}
    </p>
  );
}
