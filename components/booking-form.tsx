"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { StudioPolicies } from "@/components/studio-policies";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Calendar as CalendarIcon, Check, Copy, Gift, Ban } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Textarea } from "@/components/ui/textarea";
import { FileUpload } from "@/components/ui/file-upload";
import { BookingFormProps, Service } from "@/types/types";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { StudioPoliciesContent } from "@/components/studio-policies";
import useSWR from 'swr';
import { toast } from '@/hooks/use-toast';
import { sanitizePhoneInput } from '@/lib/phone';
import { amountForMethod, formatMwk } from '@/lib/money';
import { localMobileMoneyNumber } from '@/lib/mobile-money';
import { OVERFLOW_SLOT, EARLY_ACCESS_FEE_MWK } from "@/lib/time-slots";
import { BookingTicket } from '@/components/booking-ticket';

function CopyAccountNumber({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      aria-label={copied ? "Copied" : "Copy account number"}
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-brand-pink hover:bg-brand-pink/10"
      onClick={() => {
        void navigator.clipboard.writeText(value).then(() => {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1500);
        });
      }}
    >
      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
    </button>
  );
}

function formatServiceDuration(minutesTotal: number): string {
  if (minutesTotal < 60) {
    return `${minutesTotal} min`;
  }
  const hours = Math.floor(minutesTotal / 60);
  const minutes = minutesTotal % 60;
  if (minutes === 0) {
    return `${hours} hr`;
  }
  return `${hours} hr ${minutes} min`;
}

export function BookingForm({
  formData,
  setFormData,
  date,
  handleDateSelect,
  fullyBookedDates,
  step,
  isSubmitting,
  handleSubmit,
  handleSelectChange,
  availableSlotsForSelectedDate,
  unavailableSlots,
  formatTime,
  isPaying,
  agreedToTerms,
  setAgreedToTerms,
  handlePayment,
  setStep,
  isReschedule,
  accountBooking,
  operator,
  setOperator,
  payerNumber,
  setPayerNumber,
  failureMessage,
  allowRetry = true,
  onRetry,
  onCancelPayment,
  cancelConfirm,
  ticketDetails,
  bankDetails,
  onVerifyBank,
  bankWatching = false,
  reference,
}: BookingFormProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showPoliciesDialog, setShowPoliciesDialog] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [fileUploading, setFileUploading] = useState(false);
  const [clearedTimeSlot, setClearedTimeSlot] = useState(false);

  // SWR fetcher
  const fetcher = (url: string) => fetch(url).then(res => res.json());
  const { data: services = [], isLoading: servicesLoading } = useSWR<Service[]>('/api/services', fetcher, { refreshInterval: 1000 });
  const { data: categoriesFromApi = [] } = useSWR<any[]>('/api/categories', fetcher, { refreshInterval: 0 });

  // Prevent running on first render for services
  const isFirstServices = useRef(true);
  const prevServices = useRef(formData.services);
  useEffect(() => {
    if (isFirstServices.current) {
      isFirstServices.current = false;
      prevServices.current = formData.services;
      return;
    }
    if (!Array.isArray(services) || services.length === 0) return;
    setFormData((prev: any) => {
      const stillAvailable = prev.services.filter((id: string) =>
        services.some((s) => s.id === id && s.isAvailable && s.price != null && s.price > 0)
      );
      if (
        stillAvailable.length !== prev.services.length &&
        prevServices.current.length === prev.services.length
      ) {
        toast({
          title: 'Service(s) Unavailable',
          description: 'Some of the services you selected are no longer available, or have no price yet.',
          variant: 'destructive',
        });
      }
      prevServices.current = stillAvailable;
      return { ...prev, services: stillAvailable };
    });
  }, [services]);

  // Clear a selected time only while the customer is still choosing one.
  // Once they leave the form, this list also contains their own confirmed
  // booking, and that must not wipe the slot or show the unavailable toast.
  const isFirstSlots = useRef(true);
  const prevTimeSlot = useRef(formData.timeSlot);
  useEffect(() => {
    if (step !== "form") return;
    if (isFirstSlots.current) {
      isFirstSlots.current = false;
      prevTimeSlot.current = formData.timeSlot;
      return;
    }
    setFormData((prev: any) => {
      if (
        prev.timeSlot &&
        unavailableSlots.includes(prev.timeSlot)
      ) {
        setClearedTimeSlot(true); // trigger toast in another effect
        prevTimeSlot.current = '';
        return { ...prev, timeSlot: '' };
      }
      prevTimeSlot.current = prev.timeSlot;
      return prev;
    });
  }, [unavailableSlots, formData.timeSlot, step]);

  useEffect(() => {
    if (clearedTimeSlot) {
      toast({
        title: 'Time Slot Unavailable',
        description: 'The time slot you selected is no longer available. Please choose another time.',
        variant: 'destructive',
      });
      setClearedTimeSlot(false);
    }
  }, [clearedTimeSlot]);

  // Use centrally managed categories, falling back to categories inferred from services
  const categories = React.useMemo(() => {
    if (categoriesFromApi && Array.isArray(categoriesFromApi) && categoriesFromApi.length > 0) {
      return categoriesFromApi.map((c: any) => c.name as string);
    }
    if (!Array.isArray(services) || services.length === 0) return [];
    const cats = services.map((s: any) => s.category);
    return Array.from(new Set(cats));
  }, [categoriesFromApi, services]);

  const filteredServices = React.useMemo(() => {
    if (!selectedCategory || !Array.isArray(services)) return [];
    return services.filter((s: any) => s.category === selectedCategory);
  }, [services, selectedCategory]);

  const selectedServices = React.useMemo((): Service[] => {
    if (!Array.isArray(services)) return [];
    return formData.services
      .map((id: string) => services.find((service: Service) => service.id === id))
      .filter((service: Service | undefined): service is Service => Boolean(service));
  }, [services, formData.services]);

  const missingPrice = selectedServices.some((service) => service.price == null || service.price <= 0);
  const runningTotal = selectedServices.reduce(
    (sum, service) => sum + (service.price != null && service.price > 0 ? service.price : 0),
    0,
  );
  const totalDuration = selectedServices.reduce(
    (sum, service) => sum + (typeof service.duration === "number" ? service.duration : 0),
    0,
  );
  const isEarlyAccess = formData.timeSlot === OVERFLOW_SLOT;
  const earlyAccessFee = isEarlyAccess ? EARLY_ACCESS_FEE_MWK : 0;
  const fullAmount = runningTotal + earlyAccessFee;
  const payingByBank = operator === "bank";
  const standardDeposit = amountForMethod(payingByBank ? "bank" : operator);
  const amountDueNow = isEarlyAccess ? fullAmount : standardDeposit;
  const bookingFee = formatMwk(amountDueNow);
  const payerReady = operator === "bank" || (operator != null && localMobileMoneyNumber(payerNumber, operator) != null);
  const payerError = operator === "tnm" || operator === "airtel"
    ? payerNumber.trim() && !localMobileMoneyNumber(payerNumber, operator)
      ? "Invalid Phone Format"
      : ""
    : "";

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    const next = name === "phone" ? sanitizePhoneInput(value) : value;
    setFormData((prev: any) => ({ ...prev, [name]: next }));
  };

  const handleRemoveImage = (idx: number) => {
    setFormData((prev: any) => ({
      ...prev,
      inspirationPhotos: prev.inspirationPhotos.filter((_: any, i: number) => i !== idx),
    }));
  };

  const handleFileChange = async (files: File[]) => {
    if (files.length > 0) {
      setFileUploading(true);
      try {
        const remainingSlots = 5 - (formData.inspirationPhotos?.length || 0);
        const filesToUpload = files.slice(0, remainingSlots);
        const uploadedUrls: string[] = [];
        for (const file of filesToUpload) {
          const response = await fetch(
            `/api/bookings/upload?filename=${file.name}`,
            {
              method: "POST",
              body: file,
            }
          );
          const newBlob = await response.json();
          console.log('Upload response:', newBlob);
          if (newBlob.url) {
            uploadedUrls.push(newBlob.url);
          }
        }
        setFormData((prev: any) => ({
          ...prev,
          inspirationPhotos: [...(prev.inspirationPhotos || []), ...uploadedUrls],
        }));
      } catch (error) {
        console.error("Failed to upload file", error);
      } finally {
        setFileUploading(false);
      }
    }
  };

  return (
    <>
      <div id="wrapper"></div>
      <Card className="max-w-4xl mx-auto border-none overflow-hidden shadow-soft">
        <div className="grid md:grid-cols-2">
          <div className="relative bg-gray-100 p-8">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: "url('/IMG_9067.png')" }}
            >
              <div className="absolute inset-0 bg-black opacity-40"></div>
            </div>
            <div className="relative z-10 text-white">
              <h3 className="text-3xl font-serif mb-6">Business Hours</h3>
              <div className="space-y-3 text-lg font-light">
                <div className="flex justify-between border-b border-gray-400 py-2">
                  <span>Mon - Thu</span>
                  <span>10:00 - 16:30</span>
                </div>
                <div className="flex justify-between border-b border-gray-400 py-2">
                  <span>Friday</span>
                  <span>10:00 - 15:00</span>
                </div>
                <div className="flex justify-between border-b border-gray-400 py-2">
                  <span>Saturday</span>
                  <span>10:00 - 15:00</span>
                </div>
                <div className="flex justify-between border-b border-gray-400 py-2">
                  <span>Sunday</span>
                  <span>Closed</span>
                </div>
              </div>
            </div>
          </div>

          <div className="overflow-x-hidden bg-white p-4 sm:p-8">
            <CardHeader className="p-0 mb-6 text-center">
              <CardTitle className="text-2xl font-bold text-gray-900">
                {step === "form"
                  ? "Book Your Slot"
                  : step === "awaiting"
                    ? "Approve on your phone"
                    : step === "bank"
                      ? "Bank transfer"
                      : step === "ticket"
                        ? "Appointment confirmed"
                        : step === "failed"
                          ? "Payment not completed"
                          : "Confirm & Pay"}
              </CardTitle>
              <CardDescription className="text-sm text-gray-500">
                {step === "form"
                  ? `Service prices are a guide. The booking fee is ${bookingFee}.`
                  : step === "awaiting"
                    ? "A prompt was sent to the mobile money number. Approve it with your PIN."
                    : step === "bank"
                      ? `Transfer ${bookingFee}, then press Verify.`
                      : step === "ticket"
                        ? "Your booking fee is paid. Download the ticket below."
                        : step === "failed"
                          ? failureMessage || "The payment was not approved."
                          : payingByBank
                            ? `Review your details and transfer ${bookingFee}.`
                            : `Review your details and pay the ${bookingFee} booking fee.`}
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {step === "form" ? (
                <form onSubmit={handleSubmit} className="space-y-6">
                  {accountBooking ? (
                    <div className="space-y-3">
                      <div className="rounded-md border border-stone-200 bg-stone-950 px-4 py-3 text-sm text-white">
                        <p className="text-[11px] uppercase tracking-[0.18em] text-brand-pink">Booking as</p>
                        <p className="mt-1 font-medium">{formData.name}</p>
                        <p className="text-white/70">{formData.email}</p>
                        <p className="text-white/70">{formData.phone}</p>
                      </div>

                      {/* Gift Voucher Action Card for logged-in sessions (FR-30 / SDD 22.14) */}
                      <Link
                        href="/gift-voucher"
                        className="flex items-center justify-between p-3.5 rounded-xl border border-pink-200/80 bg-gradient-to-r from-pink-50/80 via-white to-pink-50/40 hover:border-pink-300 transition group shadow-xs"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-pink-100 flex items-center justify-center text-pink-700 group-hover:scale-105 transition">
                            <Gift className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-stone-900 flex items-center gap-1.5">
                              Buy a Gift Voucher
                              <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-full bg-pink-200/60 text-pink-800">
                                New
                              </span>
                            </p>
                            <p className="text-[11px] text-stone-500">
                              Gift luxury appointments to friends and loved ones
                            </p>
                          </div>
                        </div>
                        <span className="text-xs text-pink-700 font-medium group-hover:translate-x-0.5 transition">
                          Explore →
                        </span>
                      </Link>
                    </div>
                  ) : (
                    <>
                      <div className="grid sm:grid-cols-2 gap-4">
                        <Input
                          id="name"
                          name="name"
                          placeholder="Full Name"
                          required
                          value={formData.name}
                          onChange={handleChange}
                          className="bg-gray-50 border-gray-300 text-gray-900 rounded-md focus:ring-brand-pink focus:border-brand-pink"
                        />
                        <Input
                          id="phone"
                          name="phone"
                          placeholder="Phone Number"
                          required
                          inputMode="tel"
                          autoComplete="tel"
                          value={formData.phone}
                          onChange={handleChange}
                          className="bg-gray-50 border-gray-300 text-gray-900 rounded-md focus:ring-brand-pink focus:border-brand-pink"
                        />
                      </div>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="Email Address"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        className="bg-gray-50 border-gray-300 text-gray-900 rounded-md focus:ring-brand-pink focus:border-brand-pink"
                      />
                    </>
                  )}

                  <div className="space-y-4 pt-4 border-t border-gray-200">
                    <Label className="text-base font-medium text-gray-900">
                      Select Service Category
                    </Label>
                    {servicesLoading ? (
                      <p className="text-sm text-stone-400">Loading categories…</p>
                    ) : (
                    <Select
                      onValueChange={setSelectedCategory}
                      value={selectedCategory || ""}
                    >
                      <SelectTrigger className="bg-gray-50 border-gray-300 text-gray-900 rounded-md focus:ring-brand-pink">
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent className="bg-white text-gray-900 border-gray-200">
                        {categories.length === 0 ? (
                          <SelectItem value="__empty" disabled>
                            No categories found.
                          </SelectItem>
                        ) : (
                          categories.map((category) => (
                            <SelectItem
                              key={category}
                              value={category}
                              className="focus:bg-brand-pink/10"
                            >
                              {category
                                .replace(/-/g, " ")
                                .replace(/\b\w/g, (l: string) => l.toUpperCase())}
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                    )}
                  </div>

                  {selectedCategory && (
                    <div className="space-y-4">
                      <Label className="text-base font-medium text-gray-900">
                        Select Services
                      </Label>
                      <div className="space-y-3">
                        {filteredServices.map((service) => {
                          const priced = service.price != null && service.price > 0;
                          return (
                            <div
                              key={service.id}
                              className="flex min-w-0 flex-col gap-2 rounded-xl border border-gray-200 p-3 sm:flex-row sm:items-start sm:justify-between"
                            >
                              <div className="flex min-w-0 items-start gap-3">
                                <Checkbox
                                  id={`service-${service.id}`}
                                  name="services"
                                  value={service.id}
                                  checked={formData.services.includes(service.id)}
                                  disabled={!service.isAvailable || !priced}
                                  onCheckedChange={() => {
                                    const newServices = formData.services.includes(service.id)
                                      ? formData.services.filter((s: string) => s !== service.id)
                                      : [...formData.services, service.id];
                                    setFormData((prev: any) => ({
                                      ...prev,
                                      services: newServices,
                                    }));
                                  }}
                                  className="mt-0.5"
                                />
                                <Label
                                  htmlFor={`service-${service.id}`}
                                  className="min-w-0 font-medium leading-snug peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                >
                                  <span className="block break-words">{service.name}</span>
                                  {service.description ? (
                                    <span className="mt-1 block break-words text-sm font-normal text-gray-500">{service.description}</span>
                                  ) : null}
                                </Label>
                              </div>
                              <p className="break-words pl-7 text-sm font-medium text-gray-900 sm:shrink-0 sm:pl-0 sm:text-right">
                                {priced ? formatMwk(service.price as number) : "No price yet"}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {formData.services.length > 0 && (
                    <div className="space-y-4">
                      <Label className="text-base font-medium text-gray-900">
                        Selected Services
                      </Label>
                      <div className="flex flex-wrap gap-2">
                        {formData.services.map((serviceId: string) => {
                          const service = services.find(s => s.id === serviceId);
                          if (!service) return null;
                          return (
                            <Badge
                              key={service.id}
                              variant="default"
                              className="bg-brand-pink/10 text-brand-pink border-brand-pink/20 flex items-center gap-2 rounded-full px-3 py-1 text-sm font-normal"
                            >
                              <span>{service.name}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  const newServices = formData.services.filter(
                                    (s: any) => s !== serviceId
                                  );
                                  setFormData((prev: any) => ({
                                    ...prev,
                                    services: newServices,
                                  }));
                                }}
                                className="rounded-full hover:bg-black/10 p-0.5"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </Badge>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="space-y-4 pt-4 border-t border-gray-200">
                    <Label className="text-base font-medium text-gray-900 col-span-full">
                      Select Date & Time
                    </Label>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                        <PopoverTrigger asChild>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-full justify-start text-left font-normal bg-gray-50 border-gray-300",
                              !date && "text-muted-foreground"
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {date ? (
                              format(date, "PPP")
                            ) : (
                              <span>Pick a date</span>
                            )}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={date}
                            onSelect={(selectedDate) => {
                              handleDateSelect(selectedDate);
                              setCalendarOpen(false);
                            }}
                            initialFocus
                            disabled={(d) => {
                              const today = new Date();
                              today.setHours(0, 0, 0, 0);
                              const tomorrow = new Date(today);
                              tomorrow.setDate(today.getDate() + 1);
                              return d < tomorrow || fullyBookedDates.some(
                                (bookedDate) =>
                                  new Date(d).toDateString() ===
                                  new Date(bookedDate).toDateString()
                              );
                            }}
                          />
                        </PopoverContent>
                      </Popover>

                      <Select
                        value={formData.timeSlot}
                        onValueChange={(value) =>
                          handleSelectChange("timeSlot", value)
                        }
                        disabled={!date}
                      >
                        <SelectTrigger className="bg-gray-50 border-gray-300 text-gray-900 rounded-md focus:ring-brand-pink">
                          <SelectValue placeholder="Select a time" />
                        </SelectTrigger>
                        <SelectContent className="bg-white text-gray-900 border-gray-200">
                          {date && availableSlotsForSelectedDate.length > 0 ? (
                            availableSlotsForSelectedDate.map((slot: any) => (
                              <SelectItem
                                key={slot}
                                value={slot}
                                className="focus:bg-brand-pink/10"
                              >
                                <span className="flex items-center gap-2">
                                  <span>{formatTime(slot)}</span>
                                  {slot === OVERFLOW_SLOT && (
                                    <Badge className="bg-brand-pink/20 text-[#6e243f] border border-brand-pink/30 text-xs px-2 py-0.5 rounded-full font-semibold">
                                      Early Access (+K{EARLY_ACCESS_FEE_MWK.toLocaleString("en-US")})
                                    </Badge>
                                  )}
                                </span>
                              </SelectItem>
                            ))
                          ) : (
                            <div className="p-2 text-sm text-gray-500">
                              {date
                                ? "No slots available."
                                : "Select a date first."}
                            </div>
                          )}
                        </SelectContent>
                      </Select>
                    </div>

                    {isEarlyAccess && (
                      <div className="rounded-xl border border-brand-pink/30 bg-[#fdf5f8] p-4 text-sm text-[#6e243f]">
                        <div className="flex items-start gap-2.5">
                          <span className="text-base leading-none">✨</span>
                          <div className="space-y-1">
                            <p className="font-semibold text-[#6e243f]">
                              VIP Early Access Appointment (8:00 AM)
                            </p>
                            <p className="text-xs leading-relaxed text-[#8a3354]">
                              The 8:00 AM slot opens the studio before standard operating hours exclusively for you. 
                              Booking this slot requires an extra surcharge of <strong className="font-semibold">{formatMwk(EARLY_ACCESS_FEE_MWK)}</strong> plus the full payment of your selected services upfront.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <Textarea
                    id="notes"
                    name="notes"
                    placeholder="Additional Notes (Optional)"
                    value={formData.notes}
                    onChange={handleChange}
                    className="bg-gray-50 border-gray-300 text-gray-900 rounded-md focus:ring-brand-pink focus:border-brand-pink"
                  />

                  <div className="space-y-4">
                    <Label className="text-base font-medium text-gray-900">
                      Inspiration Photo (Optional)
                    </Label>
                    {fileUploading && (
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <svg className="animate-spin h-4 w-4 mr-2 text-brand-pink" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path></svg>
                        Uploading…
                      </div>
                    )}
                    <FileUpload
                      onChange={handleFileChange}
                      uploadedFiles={formData.inspirationPhotos}
                      onRemove={handleRemoveImage}
                    />
                  </div>

                  {formData.services.length > 0 && (
                    <div className="sticky bottom-3 z-20 rounded-2xl border border-stone-200 bg-white/95 px-4 py-3 shadow-sm backdrop-blur">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="text-sm font-medium text-brand-pink">
                          {isEarlyAccess ? "Total Due Now (Paid in Full)" : "Total"}
                        </span>
                        <span className="break-words font-semibold text-black">
                          {missingPrice || runningTotal <= 0 ? "—" : formatMwk(amountDueNow)}
                        </span>
                      </div>
                      {isEarlyAccess && (
                        <div className="mt-1 flex items-baseline justify-between gap-3 text-xs text-stone-500">
                          <span>Services ({formatMwk(runningTotal)}) + Early Access ({formatMwk(earlyAccessFee)})</span>
                        </div>
                      )}
                      <div className="mt-1 flex items-baseline justify-between gap-3 text-xs text-stone-600">
                        <span className="text-stone-500">Total duration</span>
                        <span className="shrink-0 font-medium text-stone-900">
                          {formatServiceDuration(totalDuration)}
                        </span>
                      </div>
                      {missingPrice ? (
                        <p className="mt-1 text-sm text-red-600">A selected service has no price yet.</p>
                      ) : null}
                    </div>
                  )}

                  <Button
                    type="submit"
                    className="w-full bg-brand-pink text-white hover:bg-brand-pink/90 transition-colors"
                    disabled={
                      isSubmitting ||
                      !formData.date ||
                      formData.services.length === 0 ||
                      !formData.timeSlot ||
                      missingPrice ||
                      runningTotal <= 0
                    }
                  >
                    {isSubmitting ? "Submitting..." : "Proceed"}
                  </Button>
                </form>
              ) : step === "ticket" && ticketDetails ? (
                <BookingTicket
                  details={ticketDetails}
                  serviceNames={ticketDetails.services.map((serviceId) => {
                    const service = services.find((item) => item.id === serviceId);
                    return service ? service.name : serviceId;
                  })}
                />
              ) : step === "awaiting" ? (
                <div className="space-y-4 text-center">
                  <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-brand-pink" />
                  <p className="text-gray-700">Approve the payment on your phone.</p>
                  <p className="text-sm text-gray-500">
                    {isEarlyAccess ? `Total amount ${bookingFee} (Paid in full - Early Access).` : `Booking fee ${bookingFee}.`}
                    {reference ? ` Ticket ${reference}.` : ""} Stay on this page.
                  </p>
                  {failureMessage ? (
                    <p className="text-sm text-red-600">{failureMessage}</p>
                  ) : null}
                  <div className="flex justify-center pt-1">
                    <button
                      type="button"
                      onClick={onCancelPayment}
                      className="rounded-full bg-[#f4c6d4] px-5 py-2.5 text-sm text-[#6e243f] hover:bg-[#e7b4c4]"
                    >
                      {cancelConfirm ? "Leave this payment" : "Cancel payment"}
                    </button>
                  </div>
                </div>
              ) : step === "bank" ? (
                <div className="space-y-4">
                  {bankDetails ? (
                    <div className="space-y-3 rounded-xl border border-gray-200 bg-gray-50 p-4">
                      <div>
                        <p className="text-xs uppercase tracking-[0.16em] text-gray-500">Bank</p>
                        <p className="mt-1 break-words font-medium text-gray-900">{bankDetails.bank}</p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-[0.16em] text-gray-500">Account number</p>
                        <div className="mt-1 flex items-center gap-2">
                          <p className="min-w-0 break-all font-mono text-lg text-gray-900">{bankDetails.number}</p>
                          <CopyAccountNumber value={bankDetails.number} />
                        </div>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-[0.16em] text-gray-500">Account name</p>
                        <p className="mt-1 break-words font-medium text-gray-900">{bankDetails.name || "LaurynStudio"}</p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-[0.16em] text-gray-500">Exact amount</p>
                        <p className="mt-1 break-words font-semibold text-gray-900">{bookingFee}</p>
                      </div>
                      {reference ? (
                        <div>
                          <p className="text-xs uppercase tracking-[0.16em] text-gray-500">Ticket</p>
                          <p className="mt-1 break-all font-medium text-gray-900">{reference}</p>
                        </div>
                      ) : null}
                    </div>
                  ) : (
                    <p className="text-center text-sm text-gray-600">Opening the transfer account…</p>
                  )}
                  {failureMessage ? (
                    <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{failureMessage}</p>
                  ) : null}
                  {bankWatching ? (
                    <div className="flex flex-col items-center gap-3 py-2 text-center">
                      <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-brand-pink" />
                      <p className="text-sm text-gray-600">This might take a moment</p>
                    </div>
                  ) : (
                    <Button
                      type="button"
                      onClick={onVerifyBank}
                      disabled={!bankDetails}
                      className="w-full bg-green-500 text-white hover:bg-green-600"
                    >
                      Verify
                    </Button>
                  )}
                  <button
                    type="button"
                    onClick={onCancelPayment}
                    className="w-full text-sm text-[#6e243f] underline"
                  >
                    {cancelConfirm ? "Leave this payment" : "Cancel payment"}
                  </button>
                </div>
              ) : step === "failed" ? (
                <div className="space-y-4 text-center">
                  <p className="text-gray-700">{failureMessage || "Payment was not approved."}</p>
                  {allowRetry ? (
                    <div className="flex justify-center">
                      <Button onClick={onRetry} className="h-10 rounded-full bg-brand-pink px-8 text-white hover:bg-brand-pink/90">
                        Try again
                      </Button>
                    </div>
                  ) : null}
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="space-y-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
                    <div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-4">
                      <span className="shrink-0 font-medium">Full Name</span>
                      <span className="min-w-0 break-words font-semibold text-gray-900 sm:text-right">{formData.name}</span>
                    </div>
                    <div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-4">
                      <span className="shrink-0 font-medium">Phone</span>
                      <span className="min-w-0 break-all font-semibold text-gray-900 sm:text-right">{formData.phone}</span>
                    </div>
                    <div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-4">
                      <span className="shrink-0 font-medium">Date</span>
                      <span className="min-w-0 break-words font-semibold text-gray-900 sm:text-right">{formData.date ? format(new Date(formData.date), "PPP") : ""}</span>
                    </div>
                    <div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-4">
                      <span className="shrink-0 font-medium">Time</span>
                      <span className="font-semibold text-gray-900 sm:text-right">{formatTime(formData.timeSlot)}</span>
                    </div>
                    {formData.services && formData.services.length > 0 && (
                      <div>
                        <span className="font-medium">Selected Services:</span>
                        <div className="flex flex-wrap gap-2 mt-1">
                          {formData.services.map((serviceId: string) => {
                            const service = services.find(s => s.id === serviceId);
                            if (!service) return null;
                            return (
                              <span key={service.id} className="inline-block bg-brand-pink/10 text-brand-pink border border-brand-pink/20 rounded-full px-3 py-1 text-sm font-medium">
                                {service.name}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    )}
                    {formData.inspirationPhotos && formData.inspirationPhotos.length > 0 && (
                      <div>
                        <span className="font-medium">Inspiration Photo(s):</span>
                        <div className="flex flex-wrap gap-2 mt-1">
                          {formData.inspirationPhotos.map((url: string, idx: number) => (
                            <a key={idx} href={url} target="_blank" rel="noopener noreferrer">
                              <img src={url} alt={`Inspiration ${idx + 1}`} className="w-16 h-16 object-cover rounded border border-gray-200 shadow-sm hover:scale-105 transition-transform" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                    {formData.notes && formData.notes.trim() !== "" && (
                      <div>
                        <span className="font-medium">Notes:</span>
                        <p className="text-gray-700 mt-1">{formData.notes}</p>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3">
                    {failureMessage ? (
                      <div className={`rounded-xl border p-4 text-sm ${
                        failureMessage.toLowerCase().includes("blocked")
                          ? "border-red-300 bg-red-50 text-red-900 shadow-sm"
                          : "border-red-200 bg-red-50 text-red-700"
                      }`}>
                        <div className="flex items-center gap-2 font-medium">
                          <Ban className="h-4 w-4 text-red-600 shrink-0" />
                          <span>{failureMessage}</span>
                        </div>
                        {failureMessage.toLowerCase().includes("blocked") ? (
                          <p className="mt-1 text-xs text-red-700 pl-6">
                            Appointments cannot be scheduled for this profile or phone number.
                          </p>
                        ) : null}
                      </div>
                    ) : null}
                    {!isReschedule ? (
                      <>
                        <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-3 text-xs text-gray-600">
                          {isEarlyAccess ? (
                            <div className="space-y-1">
                              <div className="flex justify-between">
                                <span>Selected services subtotal:</span>
                                <span className="font-medium text-gray-900">{formatMwk(runningTotal)}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Early access surcharge (8:00 AM):</span>
                                <span className="font-medium text-gray-900">{formatMwk(EARLY_ACCESS_FEE_MWK)}</span>
                              </div>
                              <div className="flex justify-between border-t border-gray-200 pt-1 font-semibold text-gray-900">
                                <span>Total due now (Paid in full):</span>
                                <span className="text-brand-pink">{bookingFee}</span>
                              </div>
                            </div>
                          ) : (
                            <div className="flex justify-between">
                              <span>Standard booking deposit:</span>
                              <span className="font-semibold text-gray-900">{bookingFee}</span>
                            </div>
                          )}
                        </div>
                        <p className="text-sm font-medium text-gray-900">
                          {isEarlyAccess
                            ? `Pay the full amount of ${bookingFee} with`
                            : payingByBank
                              ? `Transfer ${bookingFee} with`
                              : `Pay the ${bookingFee} booking fee with`}
                        </p>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                          <Button
                            type="button"
                            variant={operator === "tnm" ? "default" : "outline"}
                            className={`h-auto whitespace-normal py-3 ${operator === "tnm" ? "bg-brand-pink text-white hover:bg-brand-pink/90" : ""}`}
                            onClick={() => setOperator("tnm")}
                          >
                            TNM Mpamba
                          </Button>
                          <Button
                            type="button"
                            variant={operator === "airtel" ? "default" : "outline"}
                            className={`h-auto whitespace-normal py-3 ${operator === "airtel" ? "bg-brand-pink text-white hover:bg-brand-pink/90" : ""}`}
                            onClick={() => setOperator("airtel")}
                          >
                            Airtel Money
                          </Button>
                          <Button
                            type="button"
                            variant={operator === "bank" ? "default" : "outline"}
                            className={`h-auto whitespace-normal py-3 ${operator === "bank" ? "bg-brand-pink text-white hover:bg-brand-pink/90" : ""}`}
                            onClick={() => setOperator("bank")}
                          >
                            Bank Transfer
                          </Button>
                        </div>
                        {operator === "tnm" || operator === "airtel" ? (
                          <div className="space-y-2">
                            <Label htmlFor="payer-number">
                              {operator === "tnm" ? "TNM number" : "Airtel number"}
                            </Label>
                            <Input
                              id="payer-number"
                              inputMode="tel"
                              autoComplete="tel"
                              placeholder={operator === "tnm" ? "08XXXXXXXX" : "09XXXXXXXX"}
                              value={payerNumber}
                              onChange={(event) => setPayerNumber(event.target.value)}
                            />
                            {payerError ? <p className="text-sm text-red-600">{payerError}</p> : null}
                          </div>
                        ) : null}
                      </>
                    ) : null}
                  </div>

                  <div className="items-top flex space-x-2">
                    <Checkbox
                      id="terms"
                      checked={agreedToTerms}
                      onCheckedChange={(checked) =>
                        setAgreedToTerms(checked as boolean)
                      }
                    />
                    <div className="grid gap-1.5 leading-none">
                      <label
                        htmlFor="terms"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        I agree to the{' '}
                        <button
                          type="button"
                          className="text-brand-pink underline hover:text-brand-pink/80 focus:outline-none"
                          onClick={() => setShowPoliciesDialog(true)}
                        >
                          Studio Policies
                        </button>
                      </label>
                    </div>
                  </div>

                  <Dialog open={showPoliciesDialog} onOpenChange={setShowPoliciesDialog}>
                    <DialogContent className="max-w-lg">
                      <DialogTitle className="text-2xl font-serif mb-1">Studio Policies</DialogTitle>
                      <DialogDescription className="text-gray-600 mb-4 text-sm">Please read our policies carefully before confirming your appointment.</DialogDescription>
                      <StudioPoliciesContent />
                    </DialogContent>
                  </Dialog>

                  <div className="grid grid-cols-2 gap-4">
                    <Button
                      onClick={() => setStep("form")}
                      variant="outline"
                      className="w-full"
                    >
                      Go Back & Edit
                    </Button>
                    <Button
                      onClick={isReschedule ? handleSubmit : handlePayment}
                      disabled={isPaying || !agreedToTerms || (!isReschedule && (!operator || !payerReady))}
                      className="w-full bg-green-500 text-white hover:bg-green-600"
                    >
                      {isPaying ? "Processing..." : isReschedule ? "Reschedule Appointment" : "Pay"}
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </div>
        </div>
      </Card>
    </>
  );
} 