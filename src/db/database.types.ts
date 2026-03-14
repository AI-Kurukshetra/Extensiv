export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      warehouses: {
        Row: {
          id: string;
          code: string;
          name: string;
          address_line1: string | null;
          address_line2: string | null;
          city: string | null;
          state: string | null;
          postal_code: string | null;
          country: string | null;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          code: string;
          name: string;
          address_line1?: string | null;
          address_line2?: string | null;
          city?: string | null;
          state?: string | null;
          postal_code?: string | null;
          country?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          code?: string;
          name?: string;
          address_line1?: string | null;
          address_line2?: string | null;
          city?: string | null;
          state?: string | null;
          postal_code?: string | null;
          country?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      clients: {
        Row: {
          id: string;
          code: string;
          name: string;
          contact_name: string | null;
          contact_email: string | null;
          contact_phone: string | null;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          code: string;
          name: string;
          contact_name?: string | null;
          contact_email?: string | null;
          contact_phone?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          code?: string;
          name?: string;
          contact_name?: string | null;
          contact_email?: string | null;
          contact_phone?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      products: {
        Row: {
          id: string;
          client_id: string;
          sku: string;
          name: string;
          description: string | null;
          uom: string;
          barcode: string | null;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          client_id: string;
          sku: string;
          name: string;
          description?: string | null;
          uom?: string;
          barcode?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          client_id?: string;
          sku?: string;
          name?: string;
          description?: string | null;
          uom?: string;
          barcode?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      locations: {
        Row: {
          id: string;
          warehouse_id: string;
          code: string;
          zone: string | null;
          aisle: string | null;
          rack: string | null;
          bin: string | null;
          capacity_qty: number;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          warehouse_id: string;
          code: string;
          zone?: string | null;
          aisle?: string | null;
          rack?: string | null;
          bin?: string | null;
          capacity_qty?: number;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          warehouse_id?: string;
          code?: string;
          zone?: string | null;
          aisle?: string | null;
          rack?: string | null;
          bin?: string | null;
          capacity_qty?: number;
          is_active?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      inventory: {
        Row: {
          id: string;
          warehouse_id: string;
          location_id: string;
          product_id: string;
          lot_no: string;
          quantity_on_hand: number;
          quantity_reserved: number;
          quantity_damaged: number;
          quantity_available: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          warehouse_id: string;
          location_id: string;
          product_id: string;
          lot_no?: string;
          quantity_on_hand?: number;
          quantity_reserved?: number;
          quantity_damaged?: number;
          created_at?: string;
        };
        Update: {
          warehouse_id?: string;
          location_id?: string;
          product_id?: string;
          lot_no?: string;
          quantity_on_hand?: number;
          quantity_reserved?: number;
          quantity_damaged?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      receipts: {
        Row: {
          id: string;
          receipt_number: string;
          warehouse_id: string;
          client_id: string;
          status: string;
          expected_total_qty: number;
          received_total_qty: number;
          received_at: string | null;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          receipt_number: string;
          warehouse_id: string;
          client_id: string;
          status?: string;
          expected_total_qty?: number;
          received_total_qty?: number;
          received_at?: string | null;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          receipt_number?: string;
          warehouse_id?: string;
          client_id?: string;
          status?: string;
          expected_total_qty?: number;
          received_total_qty?: number;
          received_at?: string | null;
          notes?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      receipt_items: {
        Row: {
          id: string;
          receipt_id: string;
          line_no: number;
          product_id: string;
          location_id: string | null;
          expected_qty: number;
          received_qty: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          receipt_id: string;
          line_no: number;
          product_id: string;
          location_id?: string | null;
          expected_qty?: number;
          received_qty?: number;
          created_at?: string;
        };
        Update: {
          receipt_id?: string;
          line_no?: number;
          product_id?: string;
          location_id?: string | null;
          expected_qty?: number;
          received_qty?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      orders: {
        Row: {
          id: string;
          order_number: string;
          warehouse_id: string;
          client_id: string;
          status: string;
          order_date: string;
          required_ship_date: string | null;
          total_order_qty: number;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          order_number: string;
          warehouse_id: string;
          client_id: string;
          status?: string;
          order_date?: string;
          required_ship_date?: string | null;
          total_order_qty?: number;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          order_number?: string;
          warehouse_id?: string;
          client_id?: string;
          status?: string;
          order_date?: string;
          required_ship_date?: string | null;
          total_order_qty?: number;
          notes?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          line_no: number;
          product_id: string;
          ordered_qty: number;
          allocated_qty: number;
          shipped_qty: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          line_no: number;
          product_id: string;
          ordered_qty?: number;
          allocated_qty?: number;
          shipped_qty?: number;
          created_at?: string;
        };
        Update: {
          order_id?: string;
          line_no?: number;
          product_id?: string;
          ordered_qty?: number;
          allocated_qty?: number;
          shipped_qty?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      pick_tasks: {
        Row: {
          id: string;
          order_item_id: string;
          warehouse_id: string;
          location_id: string;
          status: string;
          priority: number;
          quantity_to_pick: number;
          quantity_picked: number;
          assigned_to: string | null;
          started_at: string | null;
          completed_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          order_item_id: string;
          warehouse_id: string;
          location_id: string;
          status?: string;
          priority?: number;
          quantity_to_pick?: number;
          quantity_picked?: number;
          assigned_to?: string | null;
          started_at?: string | null;
          completed_at?: string | null;
          created_at?: string;
        };
        Update: {
          order_item_id?: string;
          warehouse_id?: string;
          location_id?: string;
          status?: string;
          priority?: number;
          quantity_to_pick?: number;
          quantity_picked?: number;
          assigned_to?: string | null;
          started_at?: string | null;
          completed_at?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      shipments: {
        Row: {
          id: string;
          shipment_number: string;
          order_id: string;
          warehouse_id: string;
          client_id: string;
          status: string;
          carrier: string | null;
          tracking_number: string | null;
          total_shipped_qty: number;
          shipped_at: string | null;
          delivered_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          shipment_number: string;
          order_id: string;
          warehouse_id: string;
          client_id: string;
          status?: string;
          carrier?: string | null;
          tracking_number?: string | null;
          total_shipped_qty?: number;
          shipped_at?: string | null;
          delivered_at?: string | null;
          created_at?: string;
        };
        Update: {
          shipment_number?: string;
          order_id?: string;
          warehouse_id?: string;
          client_id?: string;
          status?: string;
          carrier?: string | null;
          tracking_number?: string | null;
          total_shipped_qty?: number;
          shipped_at?: string | null;
          delivered_at?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          full_name?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
