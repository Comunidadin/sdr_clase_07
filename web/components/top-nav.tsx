import { Icon } from "./icon";

const AVATAR =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuBf8ozbf_5nSwOU8eFPcltBmCEJF_GvVuclBkjJ9gycRHUKMQgZB9JkpQvP9lZF02jgx9o0ixKH3Pd4lHewXY2iMarusfSDf-UCbucOuJQbgvWTgHzqmYbmuJ8Fv9-6OTaKtO-lwphCAUzZaP2J0YR4gg9mO7gi0bOeNlYCyDpYMypZODhKNcdQ6wX6NEiThX4nT41mZJZiKgmb_PhMhjHVavg48wuEdPqVCJDoRgzgiZUmllCIIk8o8Flj1OBCqcemu7sL5KHxZDXI";

export function TopNav() {
  return (
    <header className="fixed top-0 right-0 w-[calc(100%-18rem)] z-40 bg-surface flex justify-between items-center h-16 px-gutter border-b border-outline-variant">
      <div className="flex items-center gap-stack-md w-full">
        <h1 className="font-headline-md text-headline-md text-primary whitespace-nowrap">
          Evolution Lead Manager
        </h1>
        <div className="flex-1 flex justify-center max-w-md">
          <div className="relative w-full">
            <Icon
              name="search"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[20px]"
            />
            <input
              className="w-full pl-10 pr-4 py-2 border border-outline-variant rounded-DEFAULT bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent font-body-sm text-body-sm transition-all duration-200"
              placeholder="Buscar leads, agentes o propiedades..."
              type="text"
            />
          </div>
        </div>
        <nav className="hidden lg:flex items-center gap-stack-md ml-auto">
          <a className="font-label-lg text-label-lg text-on-surface-variant hover:text-primary transition-colors pb-1" href="#">
            All Leads
          </a>
          <a className="font-label-lg text-label-lg text-on-surface-variant hover:text-primary transition-colors pb-1" href="#">
            Priority
          </a>
          <a className="font-label-lg text-label-lg text-on-surface-variant hover:text-primary transition-colors pb-1" href="#">
            Follow-up
          </a>
        </nav>
        <div className="flex items-center gap-stack-sm ml-stack-lg">
          <button className="p-2 text-on-surface-variant hover:text-primary hover:bg-surface-container-highest rounded-full transition-all duration-200">
            <Icon name="notifications" />
          </button>
          <button className="p-2 text-on-surface-variant hover:text-primary hover:bg-surface-container-highest rounded-full transition-all duration-200">
            <Icon name="sync" />
          </button>
          <div className="w-8 h-8 rounded-full overflow-hidden border border-outline-variant ml-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt="Coordinadora"
              className="w-full h-full object-cover"
              src={AVATAR}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
