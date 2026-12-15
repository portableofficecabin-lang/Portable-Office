"use client";

import Image from "next/image";
import Link from "next/link";
import { Layout } from "@/components/layout/Layout";
import { SEOContent } from "@/data/seoPromotions";
import { ArrowRight, CheckCircle, Phone, Mail, MapPin, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { COMPANY } from "@/lib/company";
import { promotionBreadcrumbs } from "@/lib/seo/promotionBreadcrumbs";
import { PromotionBuyerFacts } from "@/components/promotions/PromotionBuyerFacts";
import type { PromotionBuyerFactsData } from "@/data/promotionBuyerFacts";
import { getEveryCardImageLabel, visibleImageLabel } from "@/data/productImageDisclosure";

interface SEOPromotionPageProps {
  content: SEOContent;
  /** Resolved on the server for the pages configured in src/data/promotionBuyerFacts.ts (null elsewhere). */
  buyerFacts?: PromotionBuyerFactsData | null;
}

export function SEOPromotionPage({ content, buyerFacts }: SEOPromotionPageProps) {
  const crumbs = promotionBreadcrumbs(content);
  return (
    <Layout>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary to-secondary text-white py-16 md:py-24">
        <div className="container-custom">
          <div className="max-w-4xl mx-auto text-center">
            {/* Visible trail for the BreadcrumbList these pages already emit — the same list
                (promotionBreadcrumbs), so markup and page always agree. */}
            <nav aria-label="Breadcrumb" className="mb-6">
              <ol className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm text-white/80">
                {crumbs.map((crumb, index) => {
                  const isLast = index === crumbs.length - 1;
                  return (
                    /* The separator trails each crumb rather than leading the next one, so when the
                       long last crumb wraps onto its own line at 320 px it does not start with a
                       dangling "/". */
                    <li key={crumb.href} className="flex min-w-0 items-center gap-2">
                      {isLast ? (
                        <span className="font-medium text-white" aria-current="page">{crumb.name}</span>
                      ) : (
                        <>
                          <Link href={crumb.href} className="underline-offset-4 hover:text-white hover:underline">
                            {crumb.name}
                          </Link>
                          <span aria-hidden="true" className="text-white/50">/</span>
                        </>
                      )}
                    </li>
                  );
                })}
              </ol>
            </nav>
            <h1 className="font-display font-extrabold text-4xl md:text-5xl lg:text-6xl mb-6 leading-tight">
              {content.h1}
            </h1>
            <p className="text-xl md:text-2xl text-white/90 mb-8">
              Factory-built {content.imageAlt} with fast installation and a material-based warranty.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="accent" size="lg" className="text-lg font-bold px-8 py-6" asChild>
                <a href={COMPANY.whatsapp.url} target="_blank" rel="noopener noreferrer">WhatsApp Us</a>
              </Button>
              <Button variant="outline" size="lg" className="bg-white/10 text-white border-white/30 hover:bg-white/20 text-lg font-bold px-8 py-6" asChild>
                <Link href="tel:+919731897976">Call Now</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-16 md:py-24 bg-background">
        <div className="container-custom">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Left Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Image */}
              <div className="rounded-2xl overflow-hidden shadow-2xl border border-border relative aspect-[16/10]">
                <Image
                  src={content.imageUrl}
                  alt={content.imageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  className="object-cover"
                  priority
                />
                {/* The Security Cabin's card image is labelled wherever it is shown (productImageDisclosure.ts). */}
                {visibleImageLabel(getEveryCardImageLabel(content.imageUrl)) && (
                  <span className="absolute top-4 right-4 z-10 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white">
                    {visibleImageLabel(getEveryCardImageLabel(content.imageUrl))}
                  </span>
                )}
              </div>

              {/* Paragraphs */}
              <div className="space-y-6">
                {content.content.map((paragraph, index) => (
                  <p key={index} className="text-lg text-muted-foreground leading-relaxed">
                    {paragraph}
                  </p>
                ))}
              </div>

              {/* Buyer facts (SEO phase 2): exact catalogue sizes and prices, specifications, delivery and
                  installation scope, quote action — only on the pages configured for it. */}
              {buyerFacts && <PromotionBuyerFacts data={buyerFacts} productLabel={content.keyword} />}

              {/* Features */}
              <div className="bg-card rounded-2xl p-8 md:p-12 border border-border">
                <h2 className="font-display font-extrabold text-3xl mb-8 text-foreground">
                  Key Features of {content.imageAlt}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {content.keyFeatures.map((feature, index) => (
                    <div key={index} className="flex items-start gap-4">
                      <CheckCircle className="w-6 h-6 text-primary shrink-0 mt-1" />
                      <p className="text-muted-foreground font-medium">{feature}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* FAQs */}
              <div className="bg-card rounded-2xl p-8 md:p-12 border border-border">
                <h2 className="font-display font-extrabold text-3xl mb-8 text-foreground">
                  {content.imageAlt} - Frequently Asked Questions
                </h2>
                <div className="space-y-6">
                  {content.faqs.map((faq, index) => (
                    <div key={index} className="border-b border-border pb-6 last:border-0">
                      <h3 className="font-bold text-xl text-foreground mb-3 flex items-center gap-3">
                        <span className="bg-primary text-primary-foreground w-8 h-8 rounded-full flex items-center justify-center text-sm font-extrabold">
                          {index + 1}
                        </span>
                        {faq.question}
                      </h3>
                      <p className="text-muted-foreground leading-relaxed pl-11">
                        {faq.answer}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Related Products */}
              <div className="bg-muted/50 rounded-2xl p-8 md:p-12 border border-border">
                <h2 className="font-display font-extrabold text-3xl mb-8 text-foreground">
                  Related Products for {content.imageAlt}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {content.relatedProductLinks.map((link, index) => (
                    <Link
                      key={index}
                      href={link.href}
                      className="flex items-center justify-between bg-card rounded-xl p-5 border border-border hover:border-primary hover:shadow-lg transition-all duration-300"
                    >
                      <span className="font-semibold text-foreground">{link.name}</span>
                      <ExternalLink className="w-4 h-4 text-primary" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-8">
              {/* Contact Card */}
              <div className="bg-gradient-to-br from-primary to-secondary text-white rounded-2xl p-8 shadow-2xl">
                <h3 className="font-display font-extrabold text-2xl mb-6">
                  Ready to Get Started?
                </h3>
                <p className="text-white/90 mb-6">
                  Call or WhatsApp us today to discuss sizes, specifications and delivery for your {content.imageAlt}.
                </p>
                <div className="space-y-4">
                  <a href="tel:+919731897976" className="flex items-center gap-3 bg-white/10 rounded-xl p-4 hover:bg-white/20 transition-all">
                    <Phone className="w-6 h-6 text-accent" />
                    <span className="font-bold text-lg">+91 9731897976</span>
                  </a>
                  <a href="mailto:sales@portableofficecabin.com" className="flex items-center gap-3 bg-white/10 rounded-xl p-4 hover:bg-white/20 transition-all">
                    <Mail className="w-6 h-6 text-accent shrink-0" />
                    {/* An e-mail address is one unbreakable word, wider than this card on a 320 px
                        phone: min-w-0 lets it shrink and break-words wraps it inside the card.
                        text-sm where the card is narrow (phones, and the 1/3-width sidebar from lg) keeps
                        it on one line beside the icon from 390 px and at 1280 px+; sm–lg keeps text-base. */}
                    <span className="font-bold text-sm sm:text-base lg:text-sm min-w-0 break-words">sales@portableofficecabin.com</span>
                  </a>
                  <div className="flex items-start gap-3 bg-white/10 rounded-xl p-4">
                    <MapPin className="w-6 h-6 text-accent shrink-0 mt-1" />
                    <span className="font-bold">
                      Tamil Nadu Factory & Bangalore Office, Serving {content.location}
                    </span>
                  </div>
                </div>
                <Button variant="accent" size="lg" className="w-full mt-6 text-lg font-bold" asChild>
                  <a href={COMPANY.whatsapp.url} target="_blank" rel="noopener noreferrer">
                    WhatsApp Us
                  </a>
                </Button>
              </div>

              {/* Quick Links */}
              <div className="bg-card rounded-2xl p-8 border border-border shadow-lg">
                <h3 className="font-display font-extrabold text-2xl mb-6 text-foreground">
                  Explore More
                </h3>
                <ul className="space-y-4">
                  <li>
                    <Link href="/products" className="flex items-center gap-2 text-muted-foreground font-medium hover:text-primary transition-colors">
                      <ArrowRight className="w-4 h-4" />
                      View All Products
                    </Link>
                  </li>
                  <li>
                    <Link href="/about-us" className="flex items-center gap-2 text-muted-foreground font-medium hover:text-primary transition-colors">
                      <ArrowRight className="w-4 h-4" />
                      About Our Company
                    </Link>
                  </li>
                  <li>
                    <Link href="/blog" className="flex items-center gap-2 text-muted-foreground font-medium hover:text-primary transition-colors">
                      <ArrowRight className="w-4 h-4" />
                      Read Our Blog
                    </Link>
                  </li>
                  <li>
                    <Link href="/gallery" className="flex items-center gap-2 text-muted-foreground font-medium hover:text-primary transition-colors">
                      <ArrowRight className="w-4 h-4" />
                      Project Gallery
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Trust Card: only facts on record (src/lib/company.ts). Until 2026-11-26 it showed five
                  filled stars (no reviews behind them), "500+ Projects Delivered Across India" and
                  "15+ Years Experience", none of which has evidence on record. */}
              <div className="bg-amber-500/10 rounded-2xl p-8 border border-amber-500/30">
                <p className="text-foreground font-bold text-lg mb-4">
                  Built at our own factory in Tamil Nadu
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1 bg-card rounded-full text-sm font-medium border border-border text-muted-foreground">
                    GST Registered: {COMPANY.gstin}
                  </span>
                  <span className="px-3 py-1 bg-card rounded-full text-sm font-medium border border-border text-muted-foreground">
                    Material-Based Warranty
                  </span>
                  <span className="px-3 py-1 bg-card rounded-full text-sm font-medium border border-border text-muted-foreground">
                    Pan-India Delivery
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
