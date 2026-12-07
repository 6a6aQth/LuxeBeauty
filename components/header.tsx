"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { MenuIcon, UserRound } from "lucide-react"
import Logo from "@/components/logo"
import { useEffect, useState } from "react"

const navLinks = [
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/prices", label: "Prices" },
  { href: "/booking", label: "Booking" },
  { href: "/lookup", label: "Reschedule" },
  { href: "/contact", label: "Contact" },
  { href: "/policies", label: "Policies" },
]

function HeaderLogo() {
  return (
    <Link href="/" aria-label="Lauryn Luxe Beauty Studio" className="inline-flex shrink-0 text-black">
      <Logo />
    </Link>
  )
}

function AccountMenu({
  signedIn,
  wrappedEligible,
  onNavigate,
}: {
  signedIn: boolean
  wrappedEligible?: boolean
  onNavigate?: () => void
}) {
  if (!signedIn) {
    return (
      <Button asChild className="rounded-lg bg-[#f4c6d4] text-[#6e243f] hover:bg-[#e7b4c4]">
        <Link href="/sign-in" onClick={() => onNavigate?.()}>
          Sign in
        </Link>
      </Button>
    )
  }

  return (
    <div className="flex items-center gap-2">
      {wrappedEligible && (
        <Link
          href="/wrapped"
          onClick={() => onNavigate?.()}
          className="rounded-full bg-black px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#f4c6d4] transition hover:bg-stone-800"
        >
          Wrapped
        </Link>
      )}
      <Link
        href="/account"
        aria-label="Account"
        onClick={() => onNavigate?.()}
        className="flex h-11 w-11 items-center justify-center rounded-full border border-gray-300 bg-white text-gray-700 hover:border-pink-400 hover:text-pink-600"
      >
        <UserRound className="h-5 w-5" />
      </Link>
    </div>
  )
}

const Header = () => {
  const pathname = usePathname()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [signedIn, setSignedIn] = useState(false)
  const [wrappedEligible, setWrappedEligible] = useState(false)
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    let cancelled = false
    async function load() {
      const [profileRes, wrappedRes] = await Promise.all([
        fetch("/api/account/profile", { cache: "no-store" }),
        fetch("/api/wrapped/status", { cache: "no-store" }).catch(() => null),
      ])
      if (cancelled) return
      setSignedIn(profileRes.status === 200 || profileRes.status === 404)
      if (wrappedRes && wrappedRes.ok) {
        const w = (await wrappedRes.json()) as { enabled?: boolean; eligible?: boolean }
        setWrappedEligible(Boolean(w.enabled && w.eligible))
      } else {
        setWrappedEligible(false)
      }
      setChecked(true)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [pathname])

  const isAdminPage = pathname.startsWith('/admin')

  return (
    <header id="main-header" className="bg-white shadow-md">
      <div className="container mx-auto px-4 min-h-20 py-2 flex justify-between items-center">
        <HeaderLogo />

        {/* Desktop Navigation */}
        {!isAdminPage && (
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors hover:text-pink-500 ${
                  pathname === link.href
                    ? "text-pink-600 font-bold"
                    : "text-gray-600"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}

        <div className="hidden md:block">
          {isAdminPage ? (
            <div className="flex items-center pr-4">
              <span className="font-semibold text-pink-600">Admin</span>
            </div>
          ) : (
            <div className="flex items-center gap-6">
              {!isAdminPage && checked && (
                <AccountMenu signedIn={signedIn} wrappedEligible={wrappedEligible} />
              )}
              <Button asChild className="rounded-lg">
                <Link href="/booking">Book Appointment</Link>
              </Button>
            </div>
          )}
        </div>

        {/* Mobile Navigation */}
        <div className="flex items-center gap-2 md:hidden">
          {!isAdminPage && checked && (
            <AccountMenu signedIn={signedIn} wrappedEligible={wrappedEligible} onNavigate={() => setIsMobileMenuOpen(false)} />
          )}
          <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon">
                <MenuIcon className="h-6 w-6" />
                <span className="sr-only">Open menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full max-w-xs bg-white">
              <SheetTitle className="sr-only">Mobile Menu</SheetTitle>
              <SheetDescription className="sr-only">
                A list of navigation links for the website.
              </SheetDescription>
              <div className="flex flex-col h-full">
                <div className="p-6">
                  <HeaderLogo />
                </div>
                {!isAdminPage && (
                  <nav className="flex flex-col items-center justify-center flex-1 gap-6 text-lg">
                    {navLinks.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`font-medium transition-colors hover:text-pink-500 ${
                          pathname === link.href
                            ? "text-pink-600 font-bold"
                            : "text-gray-700"
                        }`}
                      >
                        {link.label}
                      </Link>
                    ))}
                  </nav>
                )}
                <div className="p-6 mt-auto">
                  {isAdminPage ? (
                     <div className="text-center">
                      <span className="font-semibold text-pink-600">Admin Mode</span>
                    </div>
                  ) : (
                    <Button asChild className="w-full rounded-none">
                      <Link href="/booking" onClick={() => setIsMobileMenuOpen(false)}>
                        Book Appointment
                      </Link>
                    </Button>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}

export default Header
