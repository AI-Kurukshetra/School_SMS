import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

type SignupPayload = {
  fullName: string;
  email: string;
  password: string;
  schoolName: string;
  role: "Admin" | "Staff";
};

const requiredFields: (keyof SignupPayload)[] = [
  "fullName",
  "email",
  "password",
  "schoolName",
  "role",
];

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<SignupPayload>;

    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json(
          { ok: false, error: `${field} is required.` },
          { status: 400 }
        );
      }
    }

    const { data: authData, error: authError } =
      await supabaseAdmin.auth.admin.createUser({
        email: body.email as string,
        password: body.password as string,
        email_confirm: true,
      });

    if (authError || !authData.user) {
      return NextResponse.json(
        { ok: false, error: authError?.message || "Signup failed." },
        { status: 500 }
      );
    }

    const { error: profileError } = await supabaseAdmin.from("profiles").insert({
      id: authData.user.id,
      email: body.email,
      full_name: body.fullName,
      school_name: body.schoolName,
      role: body.role,
      created_at: new Date().toISOString(),
    });

    if (profileError) {
      return NextResponse.json(
        { ok: false, error: profileError.message },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { ok: true, userId: authData.user.id },
      { status: 201 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected error.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
