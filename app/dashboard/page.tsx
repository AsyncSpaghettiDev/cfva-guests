"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Container,
  Stack,
  Button,
  Title,
  Paper,
  Table,
  Text,
  Group,
  LoadingOverlay,
  Badge,
} from "@mantine/core";
import { getTodayVisits } from "@/lib/firebase/visits/get";
import type { Visit } from "@/lib/types";

export default function Dashboard() {
  const router = useRouter();
  const [visits, setVisits] = useState<Visit[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadVisits();
  }, []);

  const loadVisits = async () => {
    try {
      setLoading(true);
      const data = await getTodayVisits();
      setVisits(data || []);
    } catch (err) {
      console.error("Error loading visits:", err);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("es-ES", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatEstadoCivil = (value?: string) => {
    switch (value) {
      case "soltero":
        return "Soltero/a";
      case "casado":
        return "Casado/a";
      default:
        return value || "—";
    }
  };

  const newVisitorsToday = visits.filter((visit) => {
    if (!visit.visitors?.created_at) return false;

    const visitDate = new Date(visit.visit_date);
    const visitorCreatedDate = new Date(visit.visitors.created_at);

    const isSameDay =
      visitDate.getFullYear() === visitorCreatedDate.getFullYear() &&
      visitDate.getMonth() === visitorCreatedDate.getMonth() &&
      visitDate.getDate() === visitorCreatedDate.getDate();

    return isSameDay;
  });

  return (
    <Container size="lg" py={40}>
      <LoadingOverlay visible={loading} zIndex={1000} overlayProps={{ radius: "sm", blur: 2 }} style={{ position: 'fixed' }} />

      <Stack gap={30}>
        <Group justify="space-between" align="center">
          <Title order={2} c="brand.7">
            Panel de Control
          </Title>
          <Button component={Link} href="/" variant="subtle" size="lg">
            Volver
          </Button>
        </Group>

        <Paper p={30} shadow="sm" withBorder>
          <Stack gap={20}>
            <Group justify="space-between">
              <Title order={3} size="h4">
                Visitantes Nuevos de Hoy
              </Title>
              <Badge size="xl" variant="filled">
                {newVisitorsToday.length} visitante
                {newVisitorsToday.length !== 1 ? "s" : ""}
              </Badge>
            </Group>

            {newVisitorsToday.length === 0 ? (
              <Text c="dimmed" ta="center" py={40} size="lg">
                No hay visitantes nuevos hoy
              </Text>
            ) : (
              <Table.ScrollContainer minWidth={500}>
                <Table
                  striped
                  highlightOnHover
                  withTableBorder
                  withColumnBorders
                >
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>Nombre</Table.Th>
                      <Table.Th>Estado Civil</Table.Th>
                      <Table.Th>Teléfono</Table.Th>
                      <Table.Th>¿Cómo se enteró?</Table.Th>
                      <Table.Th>Hora de Visita</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {newVisitorsToday.map((visit) => (
                      <Table.Tr key={visit.id}>
                        <Table.Td>
                          <Text fw={600} size="lg">
                            {visit.visitors?.nombre}
                          </Text>
                        </Table.Td>
                        <Table.Td>
                          <Text size="lg">
                            {formatEstadoCivil(visit.visitors?.estado_civil)}
                          </Text>
                        </Table.Td>
                        <Table.Td>
                          <Text size="lg">
                            {visit.visitors?.telefono || "—"}
                          </Text>
                        </Table.Td>
                        <Table.Td>
                          <Text size="lg">
                            {visit.visitors?.como_se_entero || "—"}
                          </Text>
                        </Table.Td>
                        <Table.Td>
                          <Text size="lg">
                            {formatTime(visit.visit_date)}
                          </Text>
                        </Table.Td>
                      </Table.Tr>
                    ))}
                  </Table.Tbody>
                </Table>
              </Table.ScrollContainer>
            )}
          </Stack>
        </Paper>

        <Button
          onClick={() => router.push("/register")}
          size="xl"
          h={70}
        >
          Registrar Nueva Visita
        </Button>
      </Stack>
    </Container>
  );
}
