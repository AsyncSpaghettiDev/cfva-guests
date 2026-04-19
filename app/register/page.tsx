"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Container,
  Stack,
  Button,
  Title,
  Switch,
  TextInput,
  Select,
  Paper,
  Group,
  Text,
  ActionIcon,
  LoadingOverlay,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useForm } from "@mantine/form";
import { IconTrash, IconCheck, IconX } from "@tabler/icons-react";
import { getAllVisitors } from "@/lib/firebase/visitors/get";
import { createVisitors } from "@/lib/firebase/visitors/post";
import { createVisits } from "@/lib/firebase/visits/post";
import type { Visitor, NewVisitorForm } from "@/lib/types";

interface VisitorEntry {
  id: string;
  isNew: boolean;
  data: NewVisitorForm | null;
  visitorId: string | null;
}

const COMO_SE_ENTERO_OPTIONS = [
  { value: "invitacion", label: "Invitación" },
  { value: "redes_sociales", label: "Redes Sociales" },
  { value: "pasando_por_aqui", label: "Pasando por aquí" },
  { value: "familiar_amigo", label: "Familiar/Amigo" },
  { value: "otro", label: "Otro" },
];

export default function Register() {
  const router = useRouter();
  const [visitors, setVisitors] = useState<VisitorEntry[]>([]);
  const [allVisitors, setAllVisitors] = useState<Visitor[]>([]);
  const [loading, setLoading] = useState(false);
  const [isNewVisitor, setIsNewVisitor] = useState(true);
  const [comoSeEnteroOtro, setComoSeEnteroOtro] = useState("");

  const form = useForm<NewVisitorForm>({
    initialValues: {
      nombre: "",
      estado_civil: "soltero",
      telefono: "",
      como_se_entero: "",
    },
    validate: {
      nombre: (value) =>
        value.length < 2
          ? "El nombre debe tener al menos 2 caracteres"
          : null,
      estado_civil: (value) =>
        !value ? "Selecciona un estado civil" : null,
      como_se_entero: (value) => {
        if (!value) return "Este campo es obligatorio";
        if (value === "otro" && comoSeEnteroOtro.length < 2)
          return "Especifica cómo se enteró";
        return null;
      },
    },
  });

  const loadVisitors = async () => {
    try {
      const data = await getAllVisitors();
      setAllVisitors(data || []);
    } catch (err) {
      console.error("Error loading visitors:", err);
    }
  };

  const addVisitor = async () => {
    if (isNewVisitor) {
      const validation = form.validate();
      if (validation.hasErrors) return;

      // Resolve the final como_se_entero value
      const resolvedComoSeEntero =
        form.values.como_se_entero === "otro"
          ? comoSeEnteroOtro
          : COMO_SE_ENTERO_OPTIONS.find(
              (o) => o.value === form.values.como_se_entero
            )?.label || form.values.como_se_entero;

      const newEntry: VisitorEntry = {
        id: Math.random().toString(36).substr(2, 9),
        isNew: true,
        data: { ...form.values, como_se_entero: resolvedComoSeEntero },
        visitorId: null,
      };

      setVisitors([...visitors, newEntry]);
      form.reset();
      setComoSeEnteroOtro("");
    } else {
      if (allVisitors.length === 0) {
        await loadVisitors();
      }
    }
  };

  const addRecurringVisitor = (visitorId: string) => {
    const visitor = allVisitors.find((v) => v.id === visitorId);
    if (!visitor) return;

    const newEntry: VisitorEntry = {
      id: Math.random().toString(36).substr(2, 9),
      isNew: false,
      data: null,
      visitorId: visitor.id,
    };

    setVisitors([...visitors, newEntry]);
  };

  const removeVisitor = (id: string) => {
    setVisitors(visitors.filter((v) => v.id !== id));
  };

  const handleSubmit = async () => {
    if (visitors.length === 0) {
      notifications.show({
        title: "Error",
        message: "Debes agregar al menos un visitante",
        color: "red",
        icon: <IconX size={18} />,
      });
      return;
    }

    setLoading(true);

    try {
      const newVisitorEntries = visitors.filter((v) => v.isNew && v.data);
      const recurringVisitorIds = visitors
        .filter((v) => !v.isNew && v.visitorId)
        .map((v) => v.visitorId!);

      let createdVisitorIds: string[] = [];

      if (newVisitorEntries.length > 0) {
        const newVisitorsData = newVisitorEntries.map((v) => v.data!);
        const createdVisitors = await createVisitors(newVisitorsData);
        createdVisitorIds = createdVisitors.map((v) => v.id);
      }

      const allVisitorIds = [...createdVisitorIds, ...recurringVisitorIds];
      const currentDate = new Date().toISOString();

      const visits = allVisitorIds.map((visitorId) => ({
        visitor_id: visitorId,
        visit_date: currentDate,
      }));

      await createVisits(visits);

      notifications.show({
        title: "¡Éxito!",
        message: "Visitas registradas correctamente",
        color: "green",
        icon: <IconCheck size={18} />,
      });

      setTimeout(() => {
        router.push("/dashboard");
      }, 1500);
    } catch (err) {
      notifications.show({
        title: "Error",
        message: err instanceof Error ? err.message : "Error al registrar las visitas",
        color: "red",
        icon: <IconX size={18} />,
      });
    } finally {
      setLoading(false);
    }
  };

  const getVisitorName = (visitorId: string) => {
    const visitor = allVisitors.find((v) => v.id === visitorId);
    return visitor?.nombre || "Desconocido";
  };

  const formatEstadoCivil = (value: string) => {
    switch (value) {
      case "soltero":
        return "Soltero/a";
      case "casado":
        return "Casado/a";
      default:
        return value;
    }
  };

  return (
    <Container size="sm" py={40}>
      <LoadingOverlay visible={loading} zIndex={1000} overlayProps={{ radius: "sm", blur: 2 }} style={{ position: 'fixed' }} />

      <Stack gap={30}>
        <Group justify="space-between" align="center">
          <Title order={2} c="brand.7">
            Registrar Visita
          </Title>
          <Button component={Link} href="/" variant="subtle">
            Volver
          </Button>
        </Group>

        <Paper p={30} shadow="sm" withBorder>
          <Stack gap={20}>
            <Switch
              label="Visitante Nuevo"
              description={
                isNewVisitor
                  ? "Agregar nuevo visitante"
                  : "Seleccionar visitante recurrente"
              }
              checked={isNewVisitor}
              onChange={(event) =>
                setIsNewVisitor(event.currentTarget.checked)
              }
              size="lg"
            />

            {isNewVisitor ? (
              <>
                <TextInput
                  label="Nombre"
                  placeholder="Juan Pérez"
                  size="lg"
                  withAsterisk
                  {...form.getInputProps("nombre")}
                />

                <Select
                  label="Estado Civil"
                  placeholder="Selecciona..."
                  size="lg"
                  withAsterisk
                  data={[
                    { value: "soltero", label: "Soltero/a" },
                    { value: "casado", label: "Casado/a" },
                  ]}
                  {...form.getInputProps("estado_civil")}
                />

                <TextInput
                  label="Teléfono"
                  placeholder="(555) 123-4567"
                  size="lg"
                  {...form.getInputProps("telefono")}
                />

                <Select
                  label="¿Cómo se enteró de la iglesia?"
                  placeholder="Selecciona..."
                  size="lg"
                  withAsterisk
                  data={COMO_SE_ENTERO_OPTIONS}
                  {...form.getInputProps("como_se_entero")}
                />

                {form.values.como_se_entero === "otro" && (
                  <TextInput
                    label="Especifique"
                    placeholder="¿Cómo se enteró?"
                    size="lg"
                    withAsterisk
                    value={comoSeEnteroOtro}
                    onChange={(e) => setComoSeEnteroOtro(e.currentTarget.value)}
                    error={
                      comoSeEnteroOtro.length > 0 && comoSeEnteroOtro.length < 2
                        ? "Debe tener al menos 2 caracteres"
                        : null
                    }
                  />
                )}

                <Button onClick={addVisitor} size="lg" mt={10}>
                  Agregar Visitante
                </Button>
              </>
            ) : (
              <>
                <Select
                  label="Seleccionar Visitante"
                  placeholder="Buscar visitante..."
                  size="lg"
                  data={allVisitors.map((v) => ({
                    value: v.id,
                    label: v.nombre,
                  }))}
                  searchable
                  onFocus={() => {
                    if (allVisitors.length === 0) loadVisitors();
                  }}
                  onChange={(value) => {
                    if (value) addRecurringVisitor(value);
                  }}
                />
              </>
            )}
          </Stack>
        </Paper>

        {visitors.length > 0 && (
          <Paper p={20} shadow="sm" withBorder>
            <Stack gap={15}>
              <Title order={3} size="h4">
                Visitantes a Registrar ({visitors.length})
              </Title>

              {visitors.map((visitor) => (
                <Paper key={visitor.id} p={15} withBorder>
                  <Group justify="space-between">
                    <div>
                      {visitor.isNew && visitor.data ? (
                        <>
                          <Text fw={600}>{visitor.data.nombre}</Text>
                          <Text size="sm" c="dimmed">
                            {formatEstadoCivil(visitor.data.estado_civil)}
                            {visitor.data.telefono
                              ? ` · ${visitor.data.telefono}`
                              : ""}
                            {" · "}
                            {visitor.data.como_se_entero}
                          </Text>
                        </>
                      ) : (
                        <>
                          <Text fw={600}>
                            {getVisitorName(visitor.visitorId!)}
                          </Text>
                          <Text size="sm" c="dimmed">
                            Visitante Recurrente
                          </Text>
                        </>
                      )}
                    </div>
                    <ActionIcon
                      color="red"
                      onClick={() => removeVisitor(visitor.id)}
                      size="lg"
                    >
                      <IconTrash size={20} />
                    </ActionIcon>
                  </Group>
                </Paper>
              ))}

              <Button
                onClick={handleSubmit}
                size="lg"
                mt={10}
                disabled={visitors.length === 0}
              >
                Registrar {visitors.length} Visita
                {visitors.length > 1 ? "s" : ""}
              </Button>
            </Stack>
          </Paper>
        )}
      </Stack>
    </Container>
  );
}
