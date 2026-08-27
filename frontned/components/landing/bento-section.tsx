import SmartSimpleBrilliant from "../smart-simple-brilliant"
import YourWorkInSync from "../your-work-in-sync"
import EffortlessIntegration from "../effortless-integration-updated"
import NumbersThatSpeak from "../numbers-that-speak"
import { Badge } from "./badge"
import { DecorativePattern } from "./decorative-pattern"

export function BentoSection() {
  return (
    <div className="w-full border-b border-[rgba(55,50,47,0.12)] flex flex-col justify-center items-center">
      <div className="self-stretch px-4 sm:px-6 md:px-8 lg:px-0 lg:max-w-[1060px] lg:w-[1060px] py-8 sm:py-12 md:py-16 border-b border-[rgba(55,50,47,0.12)] flex justify-center items-center gap-6">
        <div className="w-full max-w-[616px] lg:w-[616px] px-4 sm:px-6 py-4 sm:py-5 shadow-[0px_2px_4px_rgba(50,45,43,0.06)] overflow-hidden rounded-lg flex flex-col justify-start items-center gap-3 sm:gap-4 shadow-none">
          <Badge
            icon={
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="1" y="1" width="4" height="4" stroke="#37322F" strokeWidth="1" fill="none" />
                <rect x="7" y="1" width="4" height="4" stroke="#37322F" strokeWidth="1" fill="none" />
                <rect x="1" y="7" width="4" height="4" stroke="#37322F" strokeWidth="1" fill="none" />
                <rect x="7" y="7" width="4" height="4" stroke="#37322F" strokeWidth="1" fill="none" />
              </svg>
            }
            text="Core features"
          />
          <div className="w-full max-w-[598.06px] lg:w-[598.06px] text-center flex justify-center flex-col text-[#111] text-xl sm:text-2xl md:text-3xl lg:text-5xl font-semibold leading-tight md:leading-[60px] font-sans tracking-tight">
            Built for school lead tracking
          </div>
          <div className="self-stretch text-center text-[#555] text-sm sm:text-base font-normal leading-6 sm:leading-7 font-sans">
            Import, filter, update, and export — with the same fields
            <br />
            your team already uses in Excel.
          </div>
        </div>
      </div>

      <div className="self-stretch flex justify-center items-start">
        <DecorativePattern count={200} />

        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-0 border-l border-r border-[rgba(55,50,47,0.12)]">
          <div className="border-b border-r-0 md:border-r border-[rgba(55,50,47,0.12)] p-4 sm:p-6 md:p-8 lg:p-12 flex flex-col justify-start items-start gap-4 sm:gap-6">
            <div className="flex flex-col gap-2">
              <h3 className="text-[#111] text-lg sm:text-xl font-semibold leading-tight font-sans">
                Excel-like table
              </h3>
              <p className="text-[#555] text-sm md:text-base font-normal leading-relaxed font-sans">
                Same columns as your tracker — school, board, fees, city, contact, status, and more.
              </p>
            </div>
            <div className="w-full h-[200px] sm:h-[250px] md:h-[300px] rounded-lg flex items-center justify-center overflow-hidden">
              <SmartSimpleBrilliant
                width="100%"
                height="100%"
                theme="light"
                className="scale-50 sm:scale-65 md:scale-75 lg:scale-90"
              />
            </div>
          </div>

          <div className="border-b border-[rgba(55,50,47,0.12)] p-4 sm:p-6 md:p-8 lg:p-12 flex flex-col justify-start items-start gap-4 sm:gap-6">
            <div className="flex flex-col gap-2">
              <h3 className="text-[#111] font-semibold leading-tight font-sans text-lg sm:text-xl">
                Status & history
              </h3>
              <p className="text-[#555] text-sm md:text-base font-normal leading-relaxed font-sans">
                Update deal status inline — New, In Progress, Interested, Closed Won, and more with full history.
              </p>
            </div>
            <div className="w-full h-[200px] sm:h-[250px] md:h-[300px] rounded-lg flex overflow-hidden text-right items-center justify-center">
              <YourWorkInSync width="400" height="250" theme="light" className="scale-60 sm:scale-75 md:scale-90" />
            </div>
          </div>

          <div className="border-r-0 md:border-r border-[rgba(55,50,47,0.12)] p-4 sm:p-6 md:p-8 lg:p-12 flex flex-col justify-start items-start gap-4 sm:gap-6 bg-transparent">
            <div className="flex flex-col gap-2">
              <h3 className="text-[#111] text-lg sm:text-xl font-semibold leading-tight font-sans">
                Follow-up views
              </h3>
              <p className="text-[#555] text-sm md:text-base font-normal leading-relaxed font-sans">
                Today, overdue, and upcoming follow-ups — no separate reminder sheet needed.
              </p>
            </div>
            <div className="w-full h-[200px] sm:h-[250px] md:h-[300px] rounded-lg flex overflow-hidden justify-center items-center relative bg-transparent">
              <div className="w-full h-full flex items-center justify-center bg-transparent">
                <EffortlessIntegration width={400} height={250} className="max-w-full max-h-full" />
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-[#f0fdf4] to-transparent pointer-events-none" />
            </div>
          </div>

          <div className="p-4 sm:p-6 md:p-8 lg:p-12 flex flex-col justify-start items-start gap-4 sm:gap-6">
            <div className="flex flex-col gap-2">
              <h3 className="text-[#111] text-lg sm:text-xl font-semibold leading-tight font-sans">
                Charts & insights
              </h3>
              <p className="text-[#555] text-sm md:text-base font-normal leading-relaxed font-sans">
                Dashboard graphs by status, category, and follow-ups so you see pipeline health at a glance.
              </p>
            </div>
            <div className="w-full h-[200px] sm:h-[250px] md:h-[300px] rounded-lg flex overflow-hidden items-center justify-center relative">
              <div className="absolute inset-0 flex items-center justify-center">
                <NumbersThatSpeak
                  width="100%"
                  height="100%"
                  theme="light"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-[#f0fdf4] to-transparent pointer-events-none" />
            </div>
          </div>
        </div>

        <DecorativePattern count={200} />
      </div>
    </div>
  )
}
