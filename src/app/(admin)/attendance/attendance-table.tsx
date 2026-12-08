"use client";

import { useMemo, useState, useTransition } from "react";
import {
  checkOutMember,
  markAbsent,
  markAttendance,
} from "@/app/actions/attendance";

type MemberAttendance = {
  id: string;
  name: string;
  phone: string | null;
  status: "PRESENT" | "ABSENT" | null;
  checkIn: string | null;
  checkOut: string | null;
};

export default function AttendanceTable({
  initialMembers,
  today,
  selectedDate,
}: {
  initialMembers: MemberAttendance[];
  today: string;
  selectedDate: string;
}) {
  const [members, setMembers] =
    useState<MemberAttendance[]>(initialMembers);

  const [search, setSearch] = useState("");

  const [isPending, startTransition] =
    useTransition();

  const isToday =
    new Date(today).getTime() ===
    new Date(selectedDate).getTime();

  const filteredMembers = useMemo(() => {
    const value = search.toLowerCase().trim();

    if (!value) {
      return members;
    }

    return members.filter((member) =>
      `${member.name} ${member.phone || ""}`
        .toLowerCase()
        .includes(value)
    );
  }, [members, search]);

  function handleCheckIn(memberId: string) {
    startTransition(async () => {
      try {
        await markAttendance(memberId);

        setMembers((current) =>
          current.map((member) =>
            member.id === memberId
              ? {
                  ...member,
                  status: "PRESENT",
                  checkIn: new Date().toISOString(),
                  checkOut: null,
                }
              : member
          )
        );
      } catch (error) {
        alert(
          error instanceof Error
            ? error.message
            : "Unable to mark attendance."
        );
      }
    });
  }

  function handleAbsent(memberId: string) {
    startTransition(async () => {
      try {
        await markAbsent(memberId);

        setMembers((current) =>
          current.map((member) =>
            member.id === memberId
              ? {
                  ...member,
                  status: "ABSENT",
                  checkIn: null,
                  checkOut: null,
                }
              : member
          )
        );
      } catch (error) {
        alert(
          error instanceof Error
            ? error.message
            : "Unable to mark absent."
        );
      }
    });
  }

  function handleCheckOut(memberId: string) {
    startTransition(async () => {
      try {
        await checkOutMember(memberId);

        setMembers((current) =>
          current.map((member) =>
            member.id === memberId
              ? {
                  ...member,
                  checkOut: new Date().toISOString(),
                }
              : member
          )
        );
      } catch (error) {
        alert(
          error instanceof Error
            ? error.message
            : "Unable to check out member."
        );
      }
    });
  }

  function formatTime(value: string | null) {
    if (!value) return "—";

    return new Date(value).toLocaleTimeString(
      "en-IN",
      {
        hour: "2-digit",
        minute: "2-digit",
      }
    );
  }

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="rounded-2xl border bg-card p-4">
        <input
          type="text"
          placeholder="Search member by name or phone..."
          value={search}
          onChange={(event) =>
            setSearch(event.target.value)
          }
          className="w-full rounded-xl border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b bg-muted/40">
              <tr>
                <th className="px-6 py-4 text-left font-medium">
                  Member
                </th>

                <th className="px-6 py-4 text-left font-medium">
                  Status
                </th>

                <th className="px-6 py-4 text-left font-medium">
                  Check-in
                </th>

                <th className="px-6 py-4 text-left font-medium">
                  Check-out
                </th>

                <th className="px-6 py-4 text-right font-medium">
                  Action
                </th>
              </tr>
            </thead>

            <tbody className="divide-y">
              {filteredMembers.map((member) => (
                <tr key={member.id}>
                  {/* Member */}
                  <td className="px-6 py-4">
                    <div className="font-medium">
                      {member.name}
                    </div>

                    {member.phone && (
                      <div className="mt-1 text-xs text-muted-foreground">
                        {member.phone}
                      </div>
                    )}
                  </td>

                  {/* Status */}
                  <td className="px-6 py-4">
                    {member.status === "PRESENT" && (
                      <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                        Present
                      </span>
                    )}

                    {member.status === "ABSENT" && (
                      <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-700">
                        Absent
                      </span>
                    )}

                    {!member.status && (
                      <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                        Not marked
                      </span>
                    )}
                  </td>

                  {/* Check-in */}
                  <td className="px-6 py-4 text-muted-foreground">
                    {formatTime(member.checkIn)}
                  </td>

                  {/* Check-out */}
                  <td className="px-6 py-4 text-muted-foreground">
                    {formatTime(member.checkOut)}
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4">
                    <div className="flex justify-end gap-2">
                      {/* TODAY + NOT MARKED */}
                      {isToday && !member.status && (
                        <>
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() =>
                              handleCheckIn(member.id)
                            }
                            className="rounded-lg bg-primary px-3 py-2 text-xs font-medium text-primary-foreground disabled:opacity-50"
                          >
                            Check In
                          </button>

                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() =>
                              handleAbsent(member.id)
                            }
                            className="rounded-lg border px-3 py-2 text-xs font-medium disabled:opacity-50"
                          >
                            Absent
                          </button>
                        </>
                      )}

                      {/* TODAY + PRESENT + NOT CHECKED OUT */}
                      {isToday &&
                        member.status === "PRESENT" &&
                        !member.checkOut && (
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() =>
                              handleCheckOut(member.id)
                            }
                            className="rounded-lg border px-3 py-2 text-xs font-medium disabled:opacity-50"
                          >
                            Check Out
                          </button>
                        )}

                      {/* TODAY + CHECKED OUT */}
                      {isToday &&
                        member.status === "PRESENT" &&
                        member.checkOut && (
                          <span className="px-3 py-2 text-xs text-muted-foreground">
                            Completed
                          </span>
                        )}

                      {/* HISTORICAL */}
                      {!isToday && (
                        <span className="px-3 py-2 text-xs text-muted-foreground">
                          Historical
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {filteredMembers.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-12 text-center text-muted-foreground"
                  >
                    No members found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}