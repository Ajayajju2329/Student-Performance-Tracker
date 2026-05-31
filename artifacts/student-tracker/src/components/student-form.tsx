import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StudentInputGender } from "@workspace/api-client-react";

const subjectSchema = z.object({
  math: z.coerce.number().min(0).max(100).optional().nullable(),
  science: z.coerce.number().min(0).max(100).optional().nullable(),
  english: z.coerce.number().min(0).max(100).optional().nullable(),
  history: z.coerce.number().min(0).max(100).optional().nullable(),
  geography: z.coerce.number().min(0).max(100).optional().nullable(),
  computerScience: z.coerce.number().min(0).max(100).optional().nullable(),
  art: z.coerce.number().min(0).max(100).optional().nullable(),
  physicalEducation: z.coerce.number().min(0).max(100).optional().nullable(),
});

const studentSchema = z.object({
  studentId: z.string().min(1, "Student ID is required"),
  name: z.string().min(1, "Name is required"),
  gender: z.enum([StudentInputGender.male, StudentInputGender.female, StudentInputGender.other]),
  age: z.coerce.number().min(5).max(25),
  class: z.string().min(1, "Class is required"),
  attendance: z.coerce.number().min(0).max(100),
  subjects: subjectSchema,
  remarks: z.string().optional(),
});

export type StudentFormValues = z.infer<typeof studentSchema>;

interface StudentFormProps {
  defaultValues?: Partial<StudentFormValues>;
  onSubmit: (data: StudentFormValues) => void;
  isSubmitting?: boolean;
}

export function StudentForm({ defaultValues, onSubmit, isSubmitting }: StudentFormProps) {
  const form = useForm<StudentFormValues>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      studentId: defaultValues?.studentId || "",
      name: defaultValues?.name || "",
      gender: defaultValues?.gender || StudentInputGender.other,
      age: defaultValues?.age || 15,
      class: defaultValues?.class || "",
      attendance: defaultValues?.attendance || 100,
      subjects: defaultValues?.subjects || {},
      remarks: defaultValues?.remarks || "",
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="studentId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Student ID</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. S12345" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Full Name</FormLabel>
                <FormControl>
                  <Input placeholder="John Doe" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="gender"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Gender</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value={StudentInputGender.male}>Male</SelectItem>
                    <SelectItem value={StudentInputGender.female}>Female</SelectItem>
                    <SelectItem value={StudentInputGender.other}>Other</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="age"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Age</FormLabel>
                <FormControl>
                  <Input type="number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="class"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Class/Section</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. 10-A" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="attendance"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Attendance %</FormLabel>
                <FormControl>
                  <Input type="number" step="0.1" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="border-t pt-4">
          <h3 className="text-lg font-medium mb-4">Subject Marks</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {["math", "science", "english", "history", "geography", "computerScience", "art", "physicalEducation"].map((subject) => (
              <FormField
                key={subject}
                control={form.control}
                name={`subjects.${subject as keyof typeof subjectSchema.shape}`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="capitalize">{subject.replace(/([A-Z])/g, ' $1').trim()}</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        value={field.value ?? ""} 
                        onChange={e => field.onChange(e.target.value ? Number(e.target.value) : null)} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ))}
          </div>
        </div>

        <FormField
          control={form.control}
          name="remarks"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Remarks</FormLabel>
              <FormControl>
                <Input placeholder="Any additional notes..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-2">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save Student"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
