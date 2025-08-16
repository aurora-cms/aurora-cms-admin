"use client";

import BasePage from "@/components/page/base-page";
import {Card, CardContent, CardFooter, CardHeader} from "@/components/ui/card";
import {Button} from "@/components/ui/button";
import {ArrowLeftIcon} from "lucide-react";
import TaskLink from "@/components/ui/task-link";
import {Input} from "@/components/ui/input";
import {z} from "zod";
import {toast} from "sonner";
import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {Form, FormControl, FormField, FormItem, FormLabel} from "@/components/ui/form";
import {Textarea} from "@/components/ui/textarea";
import {useState} from "react";
import {useRouter} from "next/navigation";

const FormSchema = z.object({
    name: z.string().min(1, "Name is required"),
    description: z.string().max(500, "Description must be less than 500 characters").optional(),
});

export default function NewTenantPage() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const router = useRouter();


    const form = useForm<z.infer<typeof FormSchema>>({
        resolver: zodResolver(FormSchema),
        defaultValues: {
            name: "",
            description: "",
        }
    });

    async function onSubmit(data: z.infer<typeof FormSchema>) {
        console.log("onSubmit function called with data:", data);
        setIsSubmitting(true);
        const loader = toast.loading("Creating tenant", {
            duration: 5000,
            description: "Please wait while we create your tenant."
        });

        try {
            console.log("Preparing to make API call with data:", data);

            // Use a more explicit try/catch for the fetch operation to catch network errors
            try {
                console.log("Making fetch request to create tenant");
                const response = await fetch('http://localhost:8080/api/v1/tenants', {
                    method: 'POST',
                    mode: 'cors', // Ensure CORS is enabled
                    cache: 'no-cache',
                    credentials: 'same-origin', // Include credentials like cookies in the request
                    redirect: 'follow', // Follow redirects
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(data),
                });

                console.log("Fetch request completed with status:", response.status);

                if (!response.ok) {
                    const errorData = await response.json().catch(() => ({}));
                    console.error("Error creating tenant:", response.status, errorData);
                    throw new Error(`Error creating tenant: ${response.statusText}`);
                }

                const responseData = await response.json();
                console.log("Tenant created successfully:", responseData);
                toast.success("Tenant created successfully", {});
                // Redirect to the tenant list or details page
                router.push("/tenants");
            } catch (fetchError) {
                console.error("Fetch operation failed:", fetchError);
                throw fetchError; // Re-throw to be caught by the outer catch
            }
        } catch (e) {
            console.error("Error in tenant creation:", e);
            toast.error(`Error creating tenant: ${e instanceof Error ? e.message : "Unknown error"}`, {});
        } finally {
            console.log("Tenant creation process completed");
            toast.dismiss(loader);
            setIsSubmitting(false);
        }
    }

    return (
        <BasePage>
            <div className="md:w-3/4 sm:w-full lg:w-1/2 mx-auto z-10 items-center justify-center h-full">
                <Card>
                    <Form {...form}>
                        <form onSubmit={(e) => {
                            e.preventDefault();
                            form.handleSubmit(onSubmit)(e);
                        }} className="w-full space-y-6">
                            <CardHeader>
                                <TaskLink path="/" title="Dashboard">
                                    <Button type="button" variant="outline"
                                           className="mb-4 hover:cursor-pointer outline-1 outline-accent">
                                        <ArrowLeftIcon/> Back
                                    </Button>
                                </TaskLink>
                                <h1 className="text-2xl">Create a New Tenant</h1>
                            </CardHeader>

                            <CardContent className="space-y-6 pt-5 pb-5">
                                <FormField control={form.control}
                                           name="name"
                                           render={({field}) => (
                                               <FormItem>
                                                   <FormLabel>Tenant Name</FormLabel>
                                                   <FormControl>
                                                       <Input required placeholder="Enter tenant name" {...field} />
                                                   </FormControl>
                                                   <FormLabel className="text-sm text-muted-foreground">This will be
                                                       the
                                                       name of your tenant.</FormLabel>
                                               </FormItem>
                                           )}/>
                                <FormField control={form.control}
                                           name="description"
                                           render={({field}) => (
                                               <FormItem>
                                                   <FormLabel>Description</FormLabel>
                                                   <FormControl>
                                                       <Textarea placeholder="Enter a brief description of the tenant"
                                                                 rows={10}
                                                                 className="resize-none"
                                                                 {...field} />
                                                   </FormControl>
                                               </FormItem>
                                           )}/>
                            </CardContent>

                            <CardFooter>
                                <Button type="submit" className="w-full hover:cursor-pointer" disabled={isSubmitting}>Create Tenant</Button>
                            </CardFooter>
                        </form>
                    </Form>
                </Card>
            </div>
        </BasePage>
    )
}
