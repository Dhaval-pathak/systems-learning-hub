## 1. Containers Are NOT VMs (Namespaces, `cgroups`, MicroVMs & V8 Isolates)

A Docker container does **not** boot a separate operating system. It is simply a normal Linux process running on the **shared host Linux kernel**, wrapped in two kernel features:
- **Namespaces (The Blindfold):** Controls what the process can *see*—its own PID tree (`PID 1`), virtual network interface (`eth0`), and mounted root filesystem.
- **`cgroups` (The Leash):** Controls how much hardware the process can *use*—hard caps on CPU shares and RAM (exceeding the RAM `cgroup` limit triggers the OOM Killer with **Exit Code 137**!).

### The Isolation Spectrum
Because containers share the host kernel, a kernel bug inside a container can compromise the host. Choose isolation based on trust:

| Technology | Isolation Boundary | Cold Start | Best Use Case |
| :--- | :--- | :--- | :--- |
| **V8 Isolates** (Cloudflare Workers) | Separate JS/Wasm heaps inside **1 shared process** | ~0 ms | Trusted multi-tenant edge functions |
| **Docker Containers** | Shared host Linux kernel (Namespaces + `cgroups`) | ~200 ms | Your own backend microservices |
| **Firecracker MicroVMs** (AWS Lambda) | Hardware KVM + **own dedicated guest kernel** | ~125 ms | Running **untrusted user or AI-generated code** |

---

## 2. Cloud Primitives, Kubernetes Reconciliation & FinOps Traps

### Core Cloud Primitives
- **VPC (Virtual Private Cloud):** A software-defined private network overlaid across shared physical datacenter hardware.
- **EBS vs. S3:** EBS is a network-attached virtual hard drive (fast block storage attached to 1 EC2 instance, survives instance reboot). S3 is HTTP object storage with **11 nines (`99.999999999%`) durability** across multiple Availability Zones.
- **Kubernetes Reconciliation Loop:** K8s controllers do not run imperative deploy scripts; they run an endless `while` loop comparing **Desired State** (your YAML) vs. **Actual State** (live pods) and healing drift automatically.
- **Terraform `plan` vs. `apply`:** `terraform plan` only computes a local diff against state—`apply` can still fail midway due to IAM permission errors, cloud API quotas, or out-of-band console drift.

### Silent Cloud FinOps Bill Killers
Two networking behaviors routinely double AWS/GCP bills without warning:
1. **Cross-AZ Data Transfer:** Chatty microservices calling each other across Availability Zones pay per-GB egress fees on every RPC.
2. **NAT Gateway Egress:** Pulling 50 GB Docker images from ECR or reading S3 files through a NAT Gateway charges steep per-GB NAT processing fees—always attach free **VPC Gateway Endpoints** for S3/DynamoDB/ECR!

---

## 3. Three Classic Primitives Reborn in the Cloud

Notice how the Cloud simply recycles three primitives from earlier chapters:
1. **Browser → Cloud (V8 Isolates):** Chrome's per-tab V8 sandbox powers serverless edge workers with near-zero cold starts.
2. **Git → Cloud (Content-Addressed Image Layers):** Docker image layers are named by **SHA-256 content hashes**—unchanged base layers (`alpine`, `node`) are cached and never re-downloaded.
3. **OS `fork()` → Cloud (OverlayFS Copy-on-Write):** Just as Linux `fork()` shares RAM pages until a write copies 1 page, Docker's **OverlayFS** shares read-only base image files across 50 containers and copies a file into a container's writable upper layer *only* when that container modifies it.
