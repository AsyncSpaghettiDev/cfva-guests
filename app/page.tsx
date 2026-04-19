"use client";

import Link from "next/link";
import Image from "next/image";
import { Container, Stack, Button, Title, Center } from "@mantine/core";

export default function Home() {
  return (
    <Container size="sm" py={60}>
      <Stack gap={40}>
        <Center>
          <Image
            src="/cfva-logo.png"
            alt="CFVA Logo"
            width={200}
            height={200}
            style={{ objectFit: "contain" }}
            priority
          />
        </Center>

        <Title order={1} ta="center" c="brand.7">
          Sistema de Registro de Visitantes
        </Title>

        <Stack gap={20} mt={40}>
          <Button component={Link} href="/register" size="xl" h={80}>
            Registrar Visita
          </Button>

          <Button
            component={Link}
            href="/dashboard"
            size="xl"
            h={80}
            variant="outline"
          >
            Panel de Control
          </Button>
        </Stack>
      </Stack>
    </Container>
  );
}
