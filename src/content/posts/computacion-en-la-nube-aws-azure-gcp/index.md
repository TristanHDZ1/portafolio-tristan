---
title: "La Nube en 2026: AWS, Azure y GCP Explicados para Desarrolladores"
author: "Tristan Javier Cruz"
pubDatetime: 2026-11-27T13:00:00Z
slug: "computacion-en-la-nube-aws-azure-gcp"
featured: false
draft: false
tags:
  - aws
  - cloud
  - devops
  - arquitectura
description: "IaaS, PaaS y Serverless explicados sin humo. Comparación real de AWS, Azure y Google Cloud, IAM y el principio de mínimo privilegio, y los errores de configuración que más cuestan dinero."
---

"La nube" no es un lugar mágico: son centros de datos reales, propiedad de Amazon, Microsoft o Google, que alquilas por uso en vez de comprar y mantener tú mismo. La pregunta que debes hacerte no es "¿qué proveedor es mejor?", sino **"¿qué tanto quiero gestionar yo mismo, y qué tanto le delego al proveedor?"**

## Los 4 modelos de responsabilidad

![Comparación de qué gestiona el cliente vs el proveedor en On-Premise, IaaS, PaaS y SaaS](./assets/modelos-cloud.svg)

- **IaaS (Infraestructura como Servicio):** rentas máquinas virtuales, redes y almacenamiento crudo. Tú instalas el sistema operativo, el runtime, todo. Ejemplo: una instancia EC2 de AWS.
- **PaaS (Plataforma como Servicio):** el proveedor gestiona el sistema operativo y el runtime; tú solo subes tu código. Ejemplo: AWS Elastic Beanstalk, Azure App Service, Google App Engine.
- **SaaS (Software como Servicio):** usas la aplicación completa sin gestionar nada. Ejemplo: Gmail, Notion, Salesforce.
- **Serverless (FaaS — Function as a Service):** subes funciones individuales que se ejecutan solo cuando algo las invoca, y pagas únicamente por el tiempo de ejecución real, no por un servidor encendido 24/7. Ejemplo: AWS Lambda, Azure Functions, Google Cloud Functions.

## AWS vs Azure vs Google Cloud: servicios equivalentes

| Necesidad | AWS | Azure | Google Cloud |
|---|---|---|---|
| Máquinas virtuales | EC2 | Virtual Machines | Compute Engine |
| Funciones serverless | Lambda | Functions | Cloud Functions |
| Almacenamiento de objetos | S3 | Blob Storage | Cloud Storage |
| Base de datos relacional gestionada | RDS | Azure SQL Database | Cloud SQL |
| Base de datos NoSQL gestionada | DynamoDB | Cosmos DB | Firestore |
| Contenedores orquestados | EKS (Kubernetes) | AKS | GKE |
| CDN | CloudFront | Azure CDN | Cloud CDN |
| Gestión de identidades | IAM | Entra ID (antes Azure AD) | Cloud IAM |

**¿Cuál elegir?** AWS tiene el catálogo más grande y la comunidad más extensa (más soluciones a problemas comunes en Stack Overflow). Azure domina en empresas que ya usan el ecosistema Microsoft (Active Directory, Office 365, .NET). Google Cloud suele ser la opción preferida para equipos centrados en datos e IA (BigQuery, Vertex AI). En 2026, para un proyecto nuevo sin ataduras corporativas, **AWS sigue siendo la opción por defecto más segura por tamaño de ecosistema y documentación**.

## IAM: el principio de mínimo privilegio

El error de configuración más caro y más común en la nube es dar permisos de administrador total a credenciales que solo necesitan hacer una cosa muy específica.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "SoloLeerEscribirEnUnBucketEspecifico",
      "Effect": "Allow",
      "Action": [
        "s3:GetObject",
        "s3:PutObject"
      ],
      "Resource": "arn:aws:s3:::mi-app-uploads-prod/*"
    }
  ]
}
```

**Por qué se hace así:** esta política le permite a la aplicación leer y escribir objetos **únicamente** dentro de `mi-app-uploads-prod`, sin poder borrar buckets, listar otros buckets de la cuenta, ni tocar bases de datos. Si esas credenciales se filtran (por ejemplo, en un commit accidental), el daño queda contenido a ese único bucket, no a toda la cuenta de AWS.

> **El desastre real más repetido en la industria:** buckets de S3 configurados como públicos por error, exponiendo bases de datos de clientes, backups con contraseñas o información médica. AWS incluso añadió un bloqueo "Block Public Access" **activado por defecto** en cuentas nuevas precisamente porque este error era demasiado común y costoso.

## Variables de entorno y secretos: nunca hardcodeados

```bash
# .env (nunca se sube al repositorio — debe estar en .gitignore)
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=***
DATABASE_URL=postgres://usuario:password@rds-endpoint.amazonaws.com:5432/app
```

En producción real, ni siquiera un `.env` en el servidor es suficiente — se usan gestores de secretos dedicados:

- **AWS Secrets Manager** / **Parameter Store**: rota credenciales automáticamente y las inyecta en tiempo de ejecución.
- **Azure Key Vault**: equivalente de Microsoft, integrado con Entra ID.
- **Google Secret Manager**: equivalente de Google Cloud.

```bash
# Ejemplo: obtener un secreto en tiempo de ejecución en vez de tenerlo en texto plano
aws secretsmanager get-secret-value --secret-id prod/database/password
```

## Infraestructura como código (IaC)

Configurar servidores haciendo clic en la consola web no es reproducible ni auditable. La práctica estándar en 2026 es describir la infraestructura en archivos versionados con Git, usando [Terraform](https://developer.hashicorp.com/terraform/docs):

```hcl
resource "aws_s3_bucket" "uploads" {
  bucket = "mi-app-uploads-prod"
}

resource "aws_s3_bucket_public_access_block" "uploads_block" {
  bucket                  = aws_s3_bucket.uploads.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_db_instance" "postgres" {
  engine              = "postgres"
  engine_version       = "16"
  instance_class       = "db.t4g.micro"
  allocated_storage     = 20
  db_name               = "mi_app"
  username              = "app_user"
  password              = var.db_password  # nunca en texto plano en el .tf
  skip_final_snapshot   = false
}
```

**Por qué se hace así:** el archivo `.tf` queda en el repositorio, pasa por *pull request* y *code review* como cualquier otro cambio de código, y cualquier cambio en la infraestructura queda documentado en el historial de Git — nadie puede "arreglar algo en producción" sin dejar rastro.

## Ventajas y desventajas de multi-cloud

| | Un solo proveedor | Multi-cloud |
|---|---|---|
| **Ventaja** | Menos complejidad operativa, descuentos por volumen, soporte más simple | Evita depender de un solo proveedor (*vendor lock-in*), resiliencia ante caídas regionales |
| **Desventaja** | Si el proveedor tiene un apagón global (ha pasado con los tres grandes), tu app completa cae | Duplicas el esfuerzo de configuración, seguridad y monitoreo; costos de transferencia entre nubes |
| **Recomendación práctica** | La mayoría de startups y proyectos medianos deben quedarse con **un proveedor** y diseñar bien el *disaster recovery* dentro de él, en vez de pagar el costo de complejidad del multi-cloud sin necesitarlo realmente |||

## Errores comunes (y costosos) en la nube

- **Dejar recursos encendidos sin usar:** instancias EC2 de prueba que nadie apagó, bases de datos RDS "temporales" que llevan meses corriendo. Configura alertas de facturación (*AWS Budgets*) desde el día uno.
- **Subestimar el costo de salida de datos (egress):** mover datos **hacia dentro** de la nube suele ser gratis; mover datos **hacia fuera** (a internet, o entre regiones) tiene costo, y puede disparar la factura si no lo planeas.
- **No usar auto-scaling:** diseñar para carga fija y que el sistema se caiga en el primer pico de tráfico real, cuando el punto de la nube es precisamente escalar automáticamente según demanda.
- **Confiar en la capa gratuita sin monitorear límites:** el *Free Tier* de AWS tiene límites mensuales específicos; pasarte de ellos genera cargos que sorprenden a muchos estudiantes y side-projects.

## Recursos oficiales

- [AWS Well-Architected Framework](https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html) — los 6 pilares de una arquitectura cloud correcta, documentados por AWS.
- [Microsoft Learn — Azure Fundamentals](https://learn.microsoft.com/en-us/training/paths/azure-fundamentals/)
- [Google Cloud — Documentación](https://cloud.google.com/docs)
- [Terraform Documentation](https://developer.hashicorp.com/terraform/docs)

Con la infraestructura resuelta, el siguiente paso natural es decidir **cómo se organiza el código que corre ahí dentro**: monolito, microservicios o serverless. Eso es justo lo que cubre el artículo sobre [arquitecturas de software](/posts/arquitecturas-de-aplicaciones/arquitecturas-de-aplicaciones/).
