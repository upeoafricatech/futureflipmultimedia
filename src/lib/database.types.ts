type CallRow={id:string;title:string;show_slug:string;season_id:string;deadline:string;brief:string;closed:boolean}
type EntryRow={id:string;call_id:string;member_id:string;stage_name:string;statement:string;status:string;video:string;submitted:string;details:string|null;audition_at:string|null}
import type {Ballot} from "./voting"
import type {Contestant, Masterclass, Enrollment, Session, ClassInput, ContestantInput} from "./programmes"
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      billing_methods:{Row:{id:string;enabled:boolean;public_config:Json;updated_at:string};Insert:{id:string;enabled:boolean;public_config:Json;updated_at?:string};Update:{enabled?:boolean;public_config?:Json;updated_at?:string};Relationships:[]}
      profiles: {
        Row: {
          id: string
          full_name: string | null
          avatar_url: string | null
          phone: string | null
          district: string | null
          age_group: string | null
          suspended_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: never
        Update: {
          full_name?: string | null
          avatar_url?: string | null
          phone?: string | null
          district?: string | null
          age_group?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          user_id: string
          role: "admin" | "editor" | "instructor" | "member"
          created_at: string
        }
        Insert: never
        Update: never
        Relationships: []
      }
      account_audit: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          actor_id: string
          actor_email: string
          subject_id: string
          subject_email: string
          change_type: "member_role" | "member_suspension" | "staff_role"
          previous_value: string
          new_value: string
        }
        Insert: never
        Update: never
        Relationships: []
      }
      votes:{Row:Ballot;Insert:never;Update:never;Relationships:[]}

      contestants: {Row:Contestant; Insert:ContestantInput;Update:Partial<ContestantInput>&{revision:number};Relationships:[]}
      audition_calls:{Row:CallRow;Insert:Omit<CallRow,"id"|"closed">;Update:{closed:boolean};Relationships:[]}
      audition_entries:{Row:EntryRow;Insert:never;Update:never;Relationships:[]}
      reminder_channels:{Row:{member_id:string;email:boolean};Insert:{member_id:string;email:boolean};Update:{email:boolean};Relationships:[]}
      reminder_devices:{Row:{member_id:string;endpoint:string};Insert:{endpoint:string};Update:never;Relationships:[]}
      masterclasses: {Row:Masterclass; Insert:ClassInput;Update:Partial<ClassInput>&{revision:number};Relationships:[]}
      enrollments: {Row:Enrollment;Insert:never;Update:never;Relationships:[]}
      show_pages: {
        Row: {slug:string;revision:number;draft:Json|null;has_draft:boolean;published:Json;published_at:string;updated_by:string|null}
        Insert: {slug:string;published:Json;revision?:number;draft?:Json|null;has_draft?:boolean;published_at?:string;updated_by?:string|null}
        Update: {revision?:number;draft?:Json|null;has_draft?:boolean;published?:Json;published_at?:string;updated_by?:string|null}
        Relationships: []
      }
      articles: {
        Row: {
          audience: string
          author_id: string | null
          author_name: string | null
          author_photo_path: string | null
          body: string
          canonical_url: string | null
          category: string | null
          cover_alt: string | null
          cover_caption: string | null
          cta_label: string | null
          cta_href: string | null
          cover_path: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          excerpt: string
          featured: boolean
          focus_keyword: string | null
          gallery: string[]
          id: string
          keywords: string[]
          locale: string
          meta_description: string | null
          meta_title: string | null
          noindex: boolean
          og_image_path: string | null
          published_at: string | null
          reading_minutes: number | null
          seo_score: number | null
          slug: string
          tags: string[]
          title: string
          updated_at: string
        }
        Insert: {
          audience?: string
          author_id?: string | null
          author_name?: string | null
          author_photo_path?: string | null
          body?: string
          canonical_url?: string | null
          category?: string | null
          cover_alt?: string | null
          cover_caption?: string | null
          cta_label?: string | null
          cta_href?: string | null
          cover_path?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          excerpt?: string
          featured?: boolean
          focus_keyword?: string | null
          gallery?: string[]
          id?: string
          keywords?: string[]
          locale?: string
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean
          og_image_path?: string | null
          published_at?: string | null
          reading_minutes?: number | null
          seo_score?: number | null
          slug: string
          tags?: string[]
          title: string
          updated_at?: string
        }
        Update: {
          audience?: string
          author_id?: string | null
          author_name?: string | null
          author_photo_path?: string | null
          body?: string
          canonical_url?: string | null
          category?: string | null
          cover_alt?: string | null
          cover_caption?: string | null
          cta_label?: string | null
          cta_href?: string | null
          cover_path?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          excerpt?: string
          featured?: boolean
          focus_keyword?: string | null
          gallery?: string[]
          id?: string
          keywords?: string[]
          locale?: string
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean
          og_image_path?: string | null
          published_at?: string | null
          reading_minutes?: number | null
          seo_score?: number | null
          slug?: string
          tags?: string[]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "articles_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "console_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      case_studies: {
        Row: {
          body: string
          deleted_at: string | null
          client_id: string | null
          confidential: boolean
          cover_path: string | null
          created_at: string
          created_by: string | null
          featured: boolean
          gallery: string[]
          id: string
          industry: string | null
          locale: string
          meta_description: string | null
          meta_title: string | null
          outcomes: string[]
          project_url: string | null
          project_year: number | null
          published_at: string | null
          role: string | null
          services: string[]
          slug: string
          sort_order: number
          summary: string
          tech_stack: string[]
          testimonial_author: string | null
          testimonial_quote: string | null
          testimonial_title: string | null
          title: string
          updated_at: string
          video_url: string | null
        }
        Insert: {
          body?: string
          client_id?: string | null
          confidential?: boolean
          cover_path?: string | null
          created_at?: string
          created_by?: string | null
          featured?: boolean
          gallery?: string[]
          id?: string
          industry?: string | null
          locale?: string
          meta_description?: string | null
          meta_title?: string | null
          outcomes?: string[]
          project_url?: string | null
          project_year?: number | null
          published_at?: string | null
          role?: string | null
          services?: string[]
          slug: string
          sort_order?: number
          summary?: string
          tech_stack?: string[]
          testimonial_author?: string | null
          testimonial_quote?: string | null
          testimonial_title?: string | null
          title: string
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          body?: string
          client_id?: string | null
          confidential?: boolean
          cover_path?: string | null
          created_at?: string
          created_by?: string | null
          featured?: boolean
          gallery?: string[]
          id?: string
          industry?: string | null
          locale?: string
          meta_description?: string | null
          meta_title?: string | null
          outcomes?: string[]
          project_url?: string | null
          project_year?: number | null
          published_at?: string | null
          role?: string | null
          services?: string[]
          slug?: string
          sort_order?: number
          summary?: string
          tech_stack?: string[]
          testimonial_author?: string | null
          testimonial_quote?: string | null
          testimonial_title?: string | null
          title?: string
          updated_at?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "case_studies_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "case_studies_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "console_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      clients: {
        Row: {
          billing_email: string | null
          deleted_at: string | null
          created_at: string
          created_by: string | null
          featured: boolean
          id: string
          kra_pin: string | null
          locale: string
          logo_path: string | null
          name: string
          phone: string | null
          slug: string
          sort_order: number
          updated_at: string
          url: string | null
        }
        Insert: {
          billing_email?: string | null
          created_at?: string
          created_by?: string | null
          featured?: boolean
          id?: string
          kra_pin?: string | null
          locale?: string
          logo_path?: string | null
          name: string
          phone?: string | null
          slug: string
          sort_order?: number
          updated_at?: string
          url?: string | null
        }
        Update: {
          billing_email?: string | null
          created_at?: string
          created_by?: string | null
          featured?: boolean
          id?: string
          kra_pin?: string | null
          locale?: string
          logo_path?: string | null
          name?: string
          phone?: string | null
          slug?: string
          sort_order?: number
          updated_at?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "clients_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "console_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      email_log: {
        Row: {
          created_at: string
          id: string
          invoice_id: string | null
          lead_id: string | null
          order_id: string | null
          resend_id: string | null
          subject: string
          template: string
          to_email: string
        }
        Insert: {
          created_at?: string
          id?: string
          invoice_id?: string | null
          lead_id?: string | null
          order_id?: string | null
          resend_id?: string | null
          subject: string
          template: string
          to_email: string
        }
        Update: {
          created_at?: string
          id?: string
          invoice_id?: string | null
          lead_id?: string | null
          order_id?: string | null
          resend_id?: string | null
          subject?: string
          template?: string
          to_email?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_log_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_log_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_log_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      event_passes: {
        Row: {quantity:number;voided_at:string|null;voided_by:string|null;void_reason:string|null;checkout_mode:string|null;checkout_session:string|null;checkout_event:string|null;payment_method:string|null;event_title:string;event_start:string;event_end:string|null;event_venue:string|null;event_cover:string|null;event_cancelled:boolean;id:string;event_id:string;member_id:string|null;guest_id:string|null;holder:string|null;email:string;tier_id:string;tier_name:string;price_sle:number;reference:string|null;state:"issued"|"used"|"review"|"rejected"|"pending";demo:boolean;created_at:string;issued_at:string|null;checked_at:string|null;checked_by:string|null;reviewed_by:string|null}
        Insert: never
        Update: never
        Relationships: []
      }
      schedule_reminders: {
        Row:{member_id:string;kind:string;target:string;minutes:number;read_for:number|null}
        Insert:{member_id:string;kind:string;target:string;minutes:number;read_for?:number|null}
        Update:{minutes?:number;read_for?:number|null}
        Relationships:[]
      }
      event_reads: {
        Row: {member_id:string;event_id:string;version:string}
        Insert: {member_id?:string;event_id:string;version:string}
        Update: {member_id?:string;event_id?:string;version?:string}
        Relationships: []
      }
      events: {
        Row: {
          agenda: Json
          action_url: string | null
          cancelled: boolean
          ticket_methods: string[]
          ticket_tiers: Json
          ticket_instructions: string
          ticket_demo: boolean
          deleted_at: string | null
          body: string
          capacity: number | null
          category: string | null
          cover_path: string | null
          created_at: string
          created_by: string | null
          currency: string
          ends_at: string | null
          gallery: string[]
          id: string
          locale: string
          meta_description: string | null
          meta_title: string | null
          mode: string
          published_at: string | null
          registration_closes_at: string | null
          slug: string
          speakers: Json
          starts_at: string | null
          summary: string
          title: string
          updated_at: string
          venue: string | null
        }
        Insert: {
          agenda?: Json
          action_url?: string | null
          cancelled?: boolean
          ticket_methods?: string[]
          ticket_tiers?: Json
          ticket_instructions?: string
          ticket_demo?: boolean
          body?: string
          capacity?: number | null
          category?: string | null
          cover_path?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          ends_at?: string | null
          gallery?: string[]
          id?: string
          locale?: string
          meta_description?: string | null
          meta_title?: string | null
          mode?: string
          published_at?: string | null
          registration_closes_at?: string | null
          slug: string
          speakers?: Json
          starts_at?: string | null
          summary?: string
          title: string
          updated_at?: string
          venue?: string | null
        }
        Update: {
          agenda?: Json
          action_url?: string | null
          cancelled?: boolean
          ticket_methods?: string[]
          ticket_tiers?: Json
          ticket_instructions?: string
          ticket_demo?: boolean
          body?: string
          capacity?: number | null
          category?: string | null
          cover_path?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          ends_at?: string | null
          gallery?: string[]
          id?: string
          locale?: string
          meta_description?: string | null
          meta_title?: string | null
          mode?: string
          published_at?: string | null
          registration_closes_at?: string | null
          slug?: string
          speakers?: Json
          starts_at?: string | null
          summary?: string
          title?: string
          updated_at?: string
          venue?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "events_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "console_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_items: {
        Row: {
          description: string
          id: string
          invoice_id: string
          line_kes: number
          qty: number
          sort_order: number
          unit_kes: number
        }
        Insert: {
          description: string
          id?: string
          invoice_id: string
          line_kes?: number
          qty?: number
          sort_order?: number
          unit_kes?: number
        }
        Update: {
          description?: string
          id?: string
          invoice_id?: string
          line_kes?: number
          qty?: number
          sort_order?: number
          unit_kes?: number
        }
        Relationships: [
          {
            foreignKeyName: "invoice_items_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      invoices: {
        Row: {
          amount_paid_kes: number
          bill_company: string | null
          bill_email: string
          bill_name: string
          bill_phone: string | null
          bill_to_block: string | null
          client_id: string | null
          created_at: string
          created_by: string | null
          discount_kes: number
          discount_percent: number | null
          due_on: string | null
          from_block: string | null
          id: string
          issued_on: string | null
          lead_id: string | null
          notes: string | null
          number: string
          paid_at: string | null
          payment_note: string | null
          po_number: string | null
          provider_ref: string | null
          sent_at: string | null
          ship_to: string | null
          shipping_kes: number
          status: string
          subtotal_kes: number
          thank_you: string | null
          total_kes: number
          updated_at: string
          vat_kes: number
          vat_percent: number | null
        }
        Insert: {
          amount_paid_kes?: number
          bill_company?: string | null
          bill_email: string
          bill_name: string
          bill_phone?: string | null
          bill_to_block?: string | null
          client_id?: string | null
          created_at?: string
          created_by?: string | null
          discount_kes?: number
          discount_percent?: number | null
          due_on?: string | null
          from_block?: string | null
          id?: string
          issued_on?: string | null
          lead_id?: string | null
          notes?: string | null
          number: string
          paid_at?: string | null
          payment_note?: string | null
          po_number?: string | null
          provider_ref?: string | null
          sent_at?: string | null
          ship_to?: string | null
          shipping_kes?: number
          status?: string
          subtotal_kes?: number
          thank_you?: string | null
          total_kes?: number
          updated_at?: string
          vat_kes?: number
          vat_percent?: number | null
        }
        Update: {
          amount_paid_kes?: number
          bill_company?: string | null
          bill_email?: string
          bill_name?: string
          bill_phone?: string | null
          bill_to_block?: string | null
          client_id?: string | null
          created_at?: string
          created_by?: string | null
          discount_kes?: number
          discount_percent?: number | null
          due_on?: string | null
          from_block?: string | null
          id?: string
          issued_on?: string | null
          lead_id?: string | null
          notes?: string | null
          number?: string
          paid_at?: string | null
          payment_note?: string | null
          po_number?: string | null
          provider_ref?: string | null
          sent_at?: string | null
          ship_to?: string | null
          shipping_kes?: number
          status?: string
          subtotal_kes?: number
          thank_you?: string | null
          total_kes?: number
          updated_at?: string
          vat_kes?: number
          vat_percent?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "invoices_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "console_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_activity: {
        Row: {
          body: string
          created_at: string
          created_by: string | null
          id: string
          kind: string
          lead_id: string
        }
        Insert: {
          body?: string
          created_at?: string
          created_by?: string | null
          id?: string
          kind: string
          lead_id: string
        }
        Update: {
          body?: string
          created_at?: string
          created_by?: string | null
          id?: string
          kind?: string
          lead_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_activity_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "console_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_activity_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          assigned_to: string | null
          budget: string | null
          company: string | null
          created_at: string
          created_by: string | null
          details: Json
          email: string
          id: string
          last_contacted_at: string | null
          locale: string
          message: string | null
          name: string
          notes: string | null
          page_url: string | null
          phone: string | null
          referrer: string | null
          services: string[]
          source: string
          stage: string | null
          status: string
          timeline: string | null
          updated_at: string
          utm: Json
        }
        Insert: {
          assigned_to?: string | null
          budget?: string | null
          company?: string | null
          created_at?: string
          created_by?: string | null
          details?: Json
          email: string
          id?: string
          last_contacted_at?: string | null
          locale?: string
          message?: string | null
          name: string
          notes?: string | null
          page_url?: string | null
          phone?: string | null
          referrer?: string | null
          services?: string[]
          source: string
          stage?: string | null
          status?: string
          timeline?: string | null
          updated_at?: string
          utm?: Json
        }
        Update: {
          assigned_to?: string | null
          budget?: string | null
          company?: string | null
          created_at?: string
          created_by?: string | null
          details?: Json
          email?: string
          id?: string
          last_contacted_at?: string | null
          locale?: string
          message?: string | null
          name?: string
          notes?: string | null
          page_url?: string | null
          phone?: string | null
          referrer?: string | null
          services?: string[]
          source?: string
          stage?: string | null
          status?: string
          timeline?: string | null
          updated_at?: string
          utm?: Json
        }
        Relationships: [
          {
            foreignKeyName: "leads_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "console_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leads_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "console_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      media: {
        Row: {
          alt: string
          bucket: string
          caption: string
          created_at: string
          created_by: string | null
          description: string
          id: string
          kind: string
          locale: string
          storage_path: string
          title: string
          updated_at: string
        }
        Insert: {
          alt?: string
          bucket?: string
          caption?: string
          created_at?: string
          created_by?: string | null
          description?: string
          id?: string
          kind: string
          locale?: string
          storage_path: string
          title?: string
          updated_at?: string
        }
        Update: {
          alt?: string
          bucket?: string
          caption?: string
          created_at?: string
          created_by?: string | null
          description?: string
          id?: string
          kind?: string
          locale?: string
          storage_path?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "media_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "console_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string
          created_at: string
          href: string | null
          id: string
          read_at: string | null
          title: string
          type: string
        }
        Insert: {
          body?: string
          created_at?: string
          href?: string | null
          id?: string
          read_at?: string | null
          title: string
          type: string
        }
        Update: {
          body?: string
          created_at?: string
          href?: string | null
          id?: string
          read_at?: string | null
          title?: string
          type?: string
        }
        Relationships: []
      }
      newsletter_subscribers: {
        Row: {
          created_at: string
          email: string
          id: string
          source: string
          status: string
          unsubscribe_token: string
          unsubscribed_at: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          source?: string
          status?: string
          unsubscribe_token?: string
          unsubscribed_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          source?: string
          status?: string
          unsubscribe_token?: string
          unsubscribed_at?: string | null
        }
        Relationships: []
      }
      newsletter_campaigns: {
        Row: {
          created_at: string
          created_by: string | null
          failed_count: number
          id: string
          intro: string
          kind: string
          link_label: string | null
          link_url: string | null
          sent_count: number
          subject: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          failed_count?: number
          id?: string
          intro?: string
          kind: string
          link_label?: string | null
          link_url?: string | null
          sent_count?: number
          subject: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          failed_count?: number
          id?: string
          intro?: string
          kind?: string
          link_label?: string | null
          link_url?: string | null
          sent_count?: number
          subject?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          amount_kes: number
          currency: string
          attendee_company: string | null
          attendee_name: string | null
          batch_id: string | null
          fx_rate: number | null
          list_amount: number | null
          website_url: string | null
          checked_in_by:string|null;voided_at:string|null;voided_by:string|null;void_reason:string|null
          checked_in_at: string | null
          created_at: string
          download_expires_at: string | null
          email: string
          event_id: string | null
          id: string
          kind: string
          locale: string
          phone: string | null
          product_id: string | null
          provider: string
          provider_ref: string | null
          quantity: number
          status: string
          ticket_code: string | null
          ticket_type_id: string | null
          tier_label: string | null
          updated_at: string
        }
        Insert: {
          amount_kes: number
          currency?: string
          attendee_company?: string | null
          attendee_name?: string | null
          batch_id?: string | null
          fx_rate?: number | null
          list_amount?: number | null
          website_url?: string | null
          checked_in_at?: string | null
          created_at?: string
          download_expires_at?: string | null
          email: string
          event_id?: string | null
          id?: string
          kind?: string
          locale?: string
          phone?: string | null
          product_id?: string | null
          provider?: string
          provider_ref?: string | null
          quantity?: number
          status?: string
          ticket_code?: string | null
          ticket_type_id?: string | null
          tier_label?: string | null
          updated_at?: string
        }
        Update: {
          amount_kes?: number
          currency?: string
          attendee_company?: string | null
          attendee_name?: string | null
          batch_id?: string | null
          fx_rate?: number | null
          list_amount?: number | null
          website_url?: string | null
          checked_in_at?: string | null
          created_at?: string
          download_expires_at?: string | null
          email?: string
          event_id?: string | null
          id?: string
          kind?: string
          locale?: string
          phone?: string | null
          product_id?: string | null
          provider?: string
          provider_ref?: string | null
          quantity?: number
          status?: string
          ticket_code?: string | null
          ticket_type_id?: string | null
          tier_label?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_ticket_type_id_fkey"
            columns: ["ticket_type_id"]
            isOneToOne: false
            referencedRelation: "event_ticket_stats"
            referencedColumns: ["ticket_type_id"]
          },
          {
            foreignKeyName: "orders_ticket_type_id_fkey"
            columns: ["ticket_type_id"]
            isOneToOne: false
            referencedRelation: "ticket_types"
            referencedColumns: ["id"]
          },
        ]
      }
      partners: {
        Row: {
          blurb: string
          deleted_at: string | null
          created_at: string
          created_by: string | null
          featured: boolean
          id: string
          locale: string
          logo_path: string | null
          name: string
          relationship: string
          slug: string
          sort_order: number
          updated_at: string
          url: string | null
        }
        Insert: {
          blurb?: string
          created_at?: string
          created_by?: string | null
          featured?: boolean
          id?: string
          locale?: string
          logo_path?: string | null
          name: string
          relationship?: string
          slug: string
          sort_order?: number
          updated_at?: string
          url?: string | null
        }
        Update: {
          blurb?: string
          created_at?: string
          created_by?: string | null
          featured?: boolean
          id?: string
          locale?: string
          logo_path?: string | null
          name?: string
          relationship?: string
          slug?: string
          sort_order?: number
          updated_at?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "partners_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "console_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          created_at: string
          id: string
          invoice_id: string | null
          locale: string
          order_id: string | null
          payload: Json
          provider: string
          result: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          invoice_id?: string | null
          locale?: string
          order_id?: string | null
          payload?: Json
          provider?: string
          result?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          invoice_id?: string | null
          locale?: string
          order_id?: string | null
          payload?: Json
          provider?: string
          result?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          changelog: string | null
          deleted_at: string | null
          cover_path: string | null
          created_at: string
          created_by: string | null
          currency: string
          description: string
          file_path: string | null
          gallery: string[]
          id: string
          locale: string
          price_kes: number
          price_tiers: Json
          promo_ends_at: string | null
          promo_label: string | null
          promo_price_kes: number | null
          promo_starts_at: string | null
          published: boolean
          slug: string
          title: string
          type: string
          updated_at: string
          version: string | null
        }
        Insert: {
          changelog?: string | null
          cover_path?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string
          file_path?: string | null
          gallery?: string[]
          id?: string
          locale?: string
          price_kes?: number
          price_tiers?: Json
          promo_ends_at?: string | null
          promo_label?: string | null
          promo_price_kes?: number | null
          promo_starts_at?: string | null
          published?: boolean
          slug: string
          title: string
          type: string
          updated_at?: string
          version?: string | null
        }
        Update: {
          changelog?: string | null
          cover_path?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string
          file_path?: string | null
          gallery?: string[]
          id?: string
          locale?: string
          price_kes?: number
          price_tiers?: Json
          promo_ends_at?: string | null
          promo_label?: string | null
          promo_price_kes?: number | null
          promo_starts_at?: string | null
          published?: boolean
          slug?: string
          title?: string
          type?: string
          updated_at?: string
          version?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "console_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      experts: {
        Row: {
          bio: string
          deleted_at: string | null
          created_at: string
          created_by: string | null
          discipline: string
          email: string | null
          facebook_url: string | null
          github_url: string | null
          id: string
          instagram_url: string | null
          linkedin_url: string | null
          locale: string
          name: string
          photo_path: string | null
          published: boolean
          slug: string
          sort_order: number
          title: string
          updated_at: string
          x_url: string | null
        }
        Insert: {
          bio?: string
          created_at?: string
          created_by?: string | null
          discipline?: string
          email?: string | null
          facebook_url?: string | null
          github_url?: string | null
          id?: string
          instagram_url?: string | null
          linkedin_url?: string | null
          locale?: string
          name: string
          photo_path?: string | null
          published?: boolean
          slug: string
          sort_order?: number
          title?: string
          updated_at?: string
          x_url?: string | null
        }
        Update: {
          bio?: string
          created_at?: string
          created_by?: string | null
          discipline?: string
          email?: string | null
          facebook_url?: string | null
          github_url?: string | null
          id?: string
          instagram_url?: string | null
          linkedin_url?: string | null
          locale?: string
          name?: string
          photo_path?: string | null
          published?: boolean
          slug?: string
          sort_order?: number
          title?: string
          updated_at?: string
          x_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "experts_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "console_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      console_profiles: {
        Row: {
          avatar_path: string | null
          created_at: string
          email: string
          full_name: string
          id: string
          locale: string
          role: string
          shortcuts: string[]
          updated_at: string
        }
        Insert: {
          created_at?: string
          avatar_path?: string | null
          email: string
          full_name?: string
          id: string
          locale?: string
          role?: string
          shortcuts?: string[]
          updated_at?: string
        }
        Update: {
          created_at?: string
          avatar_path?: string | null
          email?: string
          full_name?: string
          id?: string
          locale?: string
          role?: string
          shortcuts?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      console_settings: {
        Row: {
          address_line: string | null
          autoresponder_body: string | null
          autoresponder_enabled: boolean
          autoresponder_hours: number
          autoresponder_subject: string | null
          cal_com_embed_url: string | null
          github_url: string | null
          baidu_site_verification: string | null
          bing_site_verification: string | null
          facebook_domain_verification: string | null
          google_ads_id: string | null
          google_adsense_account: string | null
          google_analytics_id: string | null
          google_review_url: string | null
          google_site_verification: string | null
          gtm_id: string | null
          id: number
          meta_pixel_id: string | null
          invoice_next_number: number
          invoice_prefix: string
          kra_pin: string | null
          legal_name: string | null
          linkedin_url: string | null
          locale: string
          icon_path: string | null
          logo_path: string | null
          payment_note: string | null
          phone: string | null
          public_email: string | null
          social_publish_webhook_url: string | null
          thank_you_note: string | null
          trading_name: string | null
          updated_at: string
          vat_percent: number | null
          x_url: string | null
          yandex_site_verification: string | null
        }
        Insert: {
          address_line?: string | null
          autoresponder_body?: string | null
          autoresponder_enabled?: boolean
          autoresponder_hours?: number
          autoresponder_subject?: string | null
          cal_com_embed_url?: string | null
          github_url?: string | null
          baidu_site_verification?: string | null
          bing_site_verification?: string | null
          facebook_domain_verification?: string | null
          google_ads_id?: string | null
          google_adsense_account?: string | null
          google_analytics_id?: string | null
          google_review_url?: string | null
          google_site_verification?: string | null
          gtm_id?: string | null
          id?: number
          meta_pixel_id?: string | null
          invoice_next_number?: number
          invoice_prefix?: string
          kra_pin?: string | null
          legal_name?: string | null
          linkedin_url?: string | null
          locale?: string
          icon_path?: string | null
          logo_path?: string | null
          payment_note?: string | null
          phone?: string | null
          public_email?: string | null
          social_publish_webhook_url?: string | null
          thank_you_note?: string | null
          trading_name?: string | null
          updated_at?: string
          vat_percent?: number | null
          x_url?: string | null
          yandex_site_verification?: string | null
        }
        Update: {
          address_line?: string | null
          autoresponder_body?: string | null
          autoresponder_enabled?: boolean
          autoresponder_hours?: number
          autoresponder_subject?: string | null
          cal_com_embed_url?: string | null
          github_url?: string | null
          baidu_site_verification?: string | null
          bing_site_verification?: string | null
          facebook_domain_verification?: string | null
          google_ads_id?: string | null
          google_adsense_account?: string | null
          google_analytics_id?: string | null
          google_review_url?: string | null
          google_site_verification?: string | null
          gtm_id?: string | null
          id?: number
          meta_pixel_id?: string | null
          invoice_next_number?: number
          invoice_prefix?: string
          kra_pin?: string | null
          legal_name?: string | null
          linkedin_url?: string | null
          locale?: string
          icon_path?: string | null
          logo_path?: string | null
          payment_note?: string | null
          phone?: string | null
          public_email?: string | null
          social_publish_webhook_url?: string | null
          thank_you_note?: string | null
          trading_name?: string | null
          updated_at?: string
          vat_percent?: number | null
          x_url?: string | null
          yandex_site_verification?: string | null
        }
        Relationships: []
      }
      ticket_types: {
        Row: {
          description: string
          event_id: string
          id: string
          max_per_order: number
          name: string
          price_kes: number
          promo_ends_at: string | null
          promo_label: string | null
          promo_price_kes: number | null
          promo_starts_at: string | null
          quota: number | null
          sales_end: string | null
          sales_start: string | null
          sort_order: number
        }
        Insert: {
          description?: string
          event_id: string
          id?: string
          max_per_order?: number
          name: string
          price_kes?: number
          promo_ends_at?: string | null
          promo_label?: string | null
          promo_price_kes?: number | null
          promo_starts_at?: string | null
          quota?: number | null
          sales_end?: string | null
          sales_start?: string | null
          sort_order?: number
        }
        Update: {
          description?: string
          event_id?: string
          id?: string
          max_per_order?: number
          name?: string
          price_kes?: number
          promo_ends_at?: string | null
          promo_label?: string | null
          promo_price_kes?: number | null
          promo_starts_at?: string | null
          quota?: number | null
          sales_end?: string | null
          sales_start?: string | null
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "ticket_types_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      youtube_slots: {
        Row: {
          slot: string;
          video_id: string;
          title: string;
          ends_at: string | null;
        };
        Insert: {
          slot: string;
          video_id: string;
          title: string;
          ends_at: string | null;
        };
        Update: {
          slot?: string;
          video_id?: string;
          title?: string;
          ends_at?: string | null;
        };
        Relationships: [];
      };
      music_releases: {
        Row: {
          id: string
          title: string
          artist: string
          url: string
          cover_path: string | null
          description: string | null
          programme: string | null
          season: string | null
          featured: boolean
          sort_order: number
          published_at: string | null
          deleted_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          artist: string
          url: string
          cover_path?: string | null
          description?: string | null
          programme?: string | null
          season?: string | null
          featured?: boolean
          sort_order?: number
          published_at?: string | null
          deleted_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          artist?: string
          url?: string
          cover_path?: string | null
          description?: string | null
          programme?: string | null
          season?: string | null
          featured?: boolean
          sort_order?: number
          published_at?: string | null
          deleted_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      member_media: {
        Row: {
          member_id: string
          media_key: string
          saved: boolean
          opened_at: string | null
          updated_at: string
        }
        Insert: {
          member_id: string
          media_key: string
          saved?: boolean
          opened_at?: string | null
          updated_at?: string
        }
        Update: {
          member_id?: string
          media_key?: string
          saved?: boolean
          opened_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      videos: {
        Row: {
          case_study_id: string | null
          deleted_at: string | null
          created_at: string
          created_by: string | null
          id: string
          locale: string
          product_id: string | null
          provider: string
          published_at: string | null
          storage_path: string | null
          title: string
          updated_at: string
          url: string | null
        }
        Insert: {
          case_study_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          locale?: string
          product_id?: string | null
          provider: string
          published_at?: string | null
          storage_path?: string | null
          title: string
          updated_at?: string
          url?: string | null
        }
        Update: {
          case_study_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          locale?: string
          product_id?: string | null
          provider?: string
          published_at?: string | null
          storage_path?: string | null
          title?: string
          updated_at?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "videos_case_study_id_fkey"
            columns: ["case_study_id"]
            isOneToOne: false
            referencedRelation: "case_studies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "videos_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "console_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "videos_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      event_ticket_stats: {
        Row: {
          checked_in: number | null
          event_id: string | null
          held: number | null
          revenue_kes: number | null
          sold: number | null
          ticket_type_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ticket_types_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      member_sessions: { Args: never; Returns: { session_id: string; device: string; last_active: string; current_device: boolean }[] }
      revoke_member_session: { Args: { p_session: string }; Returns: boolean }
      is_active_member: { Args: never; Returns: boolean }
      console_members: {
        Args: { p_query?: string; p_offset?: number }
        Returns: {
          id: string
          email: string
          full_name: string | null
          joined_at: string
          verified: boolean
          suspended: boolean
          has_member_role: boolean
        }[]
      }
      manage_member_access: {
        Args: { p_member: string; p_change: string; p_enabled: boolean }
        Returns: undefined
      }
        current_email_updates:{Args:Record<PropertyKey,never>;Returns:boolean}
        book_event_pass:{Args:{p_quantity?:number;p_event:string;p_tier:string;p_price:number;p_reference?:string;p_method?:string};Returns:string}
        event_admission:{Args:{p_event:string;p_source:string;p_id:string;p_action:string;p_reason?:string};Returns:undefined}
        event_roster:{Args:{p_event:string};Returns:Json}
        manage_event_pass:{Args:{p_pass:string;p_action:string};Returns:undefined}
        ticket_availability:{Args:{p_event:string};Returns:{tier_id:string;reserved:number}[]}
      voting_activity:{Args:{p_round?:string;p_offset:number};Returns:Json}
      correct_free_vote:{Args:{p_id:string;p_count:boolean};Returns:undefined}
      audition_action:{Args:{p_id:string;p_action:string;p_data:Json};Returns:undefined}
      completion_awards:{Args:{p_staff:boolean};Returns:Json}
      offline_options:{Args:Record<PropertyKey,never>;Returns:Json}
      save_offline_options:{Args:{p_options:Json};Returns:undefined}
      certificate_register:{Args:{p_query?:string;p_status?:string;p_page?:number;p_id?:string};Returns:Json}
      manage_award:{Args:{p_id:string;p_issue:boolean};Returns:undefined}
      verify_award:{Args:{p_code:string};Returns:Json}
      claim_reminders:{Args:{p_email:boolean;p_push:boolean};Returns:Json}
      finish_reminder:{Args:{p_id:string;p_gone:boolean};Returns:undefined}
      voting_board:{Args:never;Returns:Json}
      save_voting_round:{Args:import("zod").infer<typeof import("./voting").roundInput>; Returns:string}
      cast_vote:{Args:import("zod").infer<typeof import("./voting").ballotInput>;Returns:string}
      review_vote:{Args:{p_id:string;p_time:string;p_approve:boolean};Returns:undefined}
      manage_voting_round:{Args:{p_id:string;p_revision:number;p_action:string};Returns:undefined}

      submit_public_form:{Args:{p_contact:string;p_topic:string;p_name:string;p_message:string;p_detail:string;p_opt_in:boolean};Returns:undefined}
      leave_mailing_list:{Args:{p_token:string};Returns:boolean}
      my_email_updates:{Args:{p_enabled?:boolean};Returns:boolean}
      class_materials:{Args:{p_class:string;p_editor:boolean};Returns:Json}
      change_class_material:{Args:{p_class:string;p_version:string|null;p_remove:string|null;p_file:string|null;p_label:string|null;p_extension:string|null;p_bytes:number|null};Returns:undefined}
      learning_report:{Args:never;Returns:Json}
      payment_queue_count:{Args:never;Returns:number|null}
      can_review_payments:{Args:never;Returns:boolean}
      payment_reviewers:{Args:never;Returns:string[]}
      set_payment_reviewer:{Args:{p_editor:string;p_enabled:boolean};Returns:undefined}
      gateway_monitor:{Args:{p_mode:string;p_view:string;p_query:string;p_page:number;p_issues:boolean};Returns:Json}
      payment_operations:{Args:{p_codes:string[]};Returns:Json}
      start_gateway_action:{Args:{p_action:string;p_target:string};Returns:Json}
      finish_gateway_action:{Args:{p_id:string;p_result:string};Returns:undefined}
      log_gateway_delivery:{Args:{p_mode:string;p_session:string;p_event:string;p_name:string;p_result:string};Returns:undefined}
      finance_list:{Args:{p_filter:Json;p_page:number};Returns:Json}
      finance_decide:{Args:{p_code:string;p_revision:number;p_action:string;p_minor:number;p_reason:string;p_refund:string};Returns:Json}
      payment_notifications:{Args:never;Returns:Json}
      read_payment_notification:{Args:{p_id:string};Returns:boolean}
      partner_logos: {
        Args: never
        Returns: {id:string;name:string;url:string|null;logo_path:string|null}[]
      }
      console_audit: {
        Args: {p_query: string; p_area: string; p_offset: number}
        Returns: {id:string;created_at:string;actor_email:string;area:string;subject:string;subject_id:string;action:string;fields:string[];previous_value:string|null;new_value:string|null}[]
      }
      member_payments:{Args:{p_code:string|null};Returns:Json}
      guest_payments:{Args:{token:string;p_code:string|null};Returns:Json}
      learning_updates:{Args:never;Returns:Json}
      read_learning_update:{Args:{p_notice:string};Returns:boolean}
      learning_dashboard:{Args:never;Returns:Json}
      live_schedule:{Args:{p_class:string|null;p_editor:boolean};Returns:Json}
      plan_live_class:{Args:{p_class:string;p_title:string;p_start:string;p_minutes:number;p_count:number};Returns:undefined}
      live_access:{Args:{p_id:string;p_action:string};Returns:Json}
      record_live_report:{Args:{p_id:string;p_rows:Json};Returns:undefined}
      revoked_live_seats:{Args:{p_member:string|null;p_enrollment:string|null;p_class:string|null};Returns:{session_id:string;participant:string}[]}
      save_lesson_progress:{Args:{p_class:string;p_version:string;p_seconds:number;p_completion:string|null;p_previous:string|null};Returns:Json}
      my_class_modules:{Args:never;Returns:{class_id:string;modules:Json}[]}
      available_classes:{Args:never;Returns:Session[]}
      enroll_class:{Args:{p_class:string;p_revision:number};Returns:string}
      submit_class_payment:{Args:{p_id:string;p_method:string;p_reference:string};Returns:undefined}
      review_enrollment:{Args:{p_id:string;p_action:string;p_status:string};Returns:undefined}
      published_show: { Args: { show_slug: string }; Returns: Json }
      operational_report:{ Args:never; Returns:Json }
      console_activity: { Args: never; Returns: Json }
      can_edit: { Args: never; Returns: boolean }
      check_in_ticket: {
        Args: { p_checked_in: boolean; p_order_id: string }
        Returns: string
      }
      create_ticket_order: {
        Args: {
          p_company?: string
          p_email: string
          p_event_id: string
          p_name: string
          p_phone: string
          p_quantity: number
          p_ticket_type_id: string
        }
        Returns: {
          amount_kes: number
          order_id: string
          order_status: string
          ticket_code: string
        }[]
      }
      is_owner: { Args: never; Returns: boolean }
      is_staff: { Args: never; Returns: boolean }
      next_invoice_number: { Args: never; Returns: string }
      staff_role: { Args: never; Returns: string }
      ticket_holds: {
        Args: { p_event_ids: string[] }
        Returns: {
          event_id: string
          taken: number
          ticket_type_id: string
        }[]
      }
      ticket_order_status: {
        Args: { p_order_id: string }
        Returns: {
          event_title: string
          order_status: string
          quantity: number
          ticket_code: string
        }[]
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
