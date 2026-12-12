use std::collections::BTreeMap;

use llm_adapter::capability::{
  AttachmentKind, AttachmentSource, ModelFeature, ModelInput, ModelOutput, ModelRequirements,
};

#[derive(Clone, Copy, PartialEq, Eq)]
pub(crate) enum RouteOperation {
  Chat,
  Structured,
  Embedding,
  Rerank,
  Image,
  Transcription,
}

#[derive(Clone, PartialEq, Eq)]
pub(crate) struct CatalogSlot {
  pub(crate) id: &'static str,
  pub(crate) operation: RouteOperation,
  pub(crate) requirements: ModelRequirements,
}

/// Kamayuq (#33): tareas para las que el admin elige el modelo de la organización.
pub(crate) const TASKS: [&str; 7] = [
  "chat",
  "text",
  "structured",
  "image",
  "embedding",
  "rerank",
  "transcription",
];

/// Tarea a la que pertenece un pedido: por lo que necesita (audio → transcripción)
/// y, si no, por su slot.
pub(crate) fn task_for_slot(slot: &CatalogSlot) -> Option<&'static str> {
  let requirements = &slot.requirements;
  if requirements.input.contains(&ModelInput::Audio) || requirements.attachment_kinds.contains(&AttachmentKind::Audio) {
    return Some("transcription");
  }
  Some(match slot.id {
    "chat.default" => "chat",
    "prompt.text" => "text",
    "chat.structured" | "prompt.structured" | "action.mindmap.generate" | "action.slides.outline" => "structured",
    "image.generate" | "action.image.filter.anime" => "image",
    "index.embedding" => "embedding",
    "search.rerank" => "rerank",
    "transcript.audio" => "transcription",
    _ => return None,
  })
}

/// Kamayuq (#33): modelo que el admin eligió para la tarea de este pedido, si
/// eligió uno. Si no ("Automático"), se usa el primer modelo activo de la
/// organización que sirva para el pedido. Ya no hay modelos de fábrica.
pub(crate) fn task_model<'a>(slot: &CatalogSlot, tasks: &'a BTreeMap<String, String>) -> Option<&'a str> {
  task_for_slot(slot).and_then(|task| tasks.get(task)).map(String::as_str)
}

pub(crate) fn slot(id: &str) -> Option<CatalogSlot> {
  let (canonical, operation, input, output, features, attachment_kinds, attachment_sources) = match id {
    "chat.default" | "prompt.text" => (
      if id == "chat.default" {
        "chat.default"
      } else {
        "prompt.text"
      },
      RouteOperation::Chat,
      vec![ModelInput::Text],
      vec![ModelOutput::Text],
      vec![],
      vec![],
      vec![],
    ),
    "chat.structured" | "prompt.structured" => (
      if id == "chat.structured" {
        "chat.structured"
      } else {
        "prompt.structured"
      },
      RouteOperation::Structured,
      vec![ModelInput::Text],
      vec![ModelOutput::Structured],
      vec![],
      vec![],
      vec![],
    ),
    "action.mindmap.generate" => (
      "action.mindmap.generate",
      RouteOperation::Structured,
      vec![ModelInput::Text],
      vec![ModelOutput::Structured],
      vec![],
      vec![],
      vec![],
    ),
    "action.slides.outline" => (
      "action.slides.outline",
      RouteOperation::Structured,
      vec![ModelInput::Text],
      vec![ModelOutput::Structured],
      vec![],
      vec![],
      vec![],
    ),
    "image.generate" | "action.image.filter.anime" => (
      match id {
        "image.generate" => "image.generate",
        _ => "action.image.filter.anime",
      },
      RouteOperation::Image,
      vec![ModelInput::Text],
      vec![ModelOutput::Image],
      vec![],
      vec![],
      vec![],
    ),
    "index.embedding" => (
      "index.embedding",
      RouteOperation::Embedding,
      vec![ModelInput::Text],
      vec![ModelOutput::Embedding],
      vec![],
      vec![],
      vec![],
    ),
    "search.rerank" => (
      "search.rerank",
      RouteOperation::Rerank,
      vec![ModelInput::Text],
      vec![ModelOutput::Rerank],
      vec![],
      vec![],
      vec![],
    ),
    "transcript.audio" => (
      "transcript.audio",
      RouteOperation::Transcription,
      vec![ModelInput::Audio],
      vec![ModelOutput::Structured],
      vec![],
      vec![AttachmentKind::Audio],
      vec![
        AttachmentSource::Url,
        AttachmentSource::Data,
        AttachmentSource::Bytes,
        AttachmentSource::FileHandle,
      ],
    ),
    _ => return None,
  };
  Some(CatalogSlot {
    id: canonical,
    operation,
    requirements: ModelRequirements {
      input,
      output,
      features,
      attachment_kinds,
      attachment_sources,
    },
  })
}

pub(crate) fn with_request_requirements(
  mut slot: CatalogSlot,
  needs_tools: bool,
  attachment_kinds: Vec<AttachmentKind>,
  attachment_sources: Vec<AttachmentSource>,
) -> CatalogSlot {
  if needs_tools {
    slot.requirements.features.push(ModelFeature::ToolCalling);
  }
  for kind in attachment_kinds {
    let input = match kind {
      AttachmentKind::Image => ModelInput::Image,
      AttachmentKind::Audio => ModelInput::Audio,
      AttachmentKind::File => ModelInput::File,
    };
    if !slot.requirements.input.contains(&input) {
      slot.requirements.input.push(input);
    }
    if !slot.requirements.attachment_kinds.contains(&kind) {
      slot.requirements.attachment_kinds.push(kind);
    }
  }
  for source in attachment_sources {
    if !slot.requirements.attachment_sources.contains(&source) {
      slot.requirements.attachment_sources.push(source);
    }
  }
  slot
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn inventory_slots_have_one_operation_and_explicit_requirements() {
    let slots = [
      "chat.default",
      "chat.structured",
      "prompt.text",
      "prompt.structured",
      "action.mindmap.generate",
      "action.slides.outline",
      "action.image.filter.anime",
      "image.generate",
      "index.embedding",
      "search.rerank",
      "transcript.audio",
    ];
    for id in slots {
      let slot = slot(id).expect("inventory slot must exist");
      assert!(!slot.requirements.input.is_empty());
      assert!(!slot.requirements.output.is_empty());
    }
  }

  #[test]
  fn task_model_is_the_admin_choice_for_the_task() {
    let tasks = BTreeMap::from([
      ("text".to_string(), "gemini-3.7-flash".to_string()),
      ("transcription".to_string(), "gemini-3.7-pro".to_string()),
    ]);
    assert_eq!(
      task_model(&slot("prompt.text").unwrap(), &tasks),
      Some("gemini-3.7-flash")
    );
    // Sin elección del admin: Automático.
    assert_eq!(task_model(&slot("chat.default").unwrap(), &tasks), None);
    // Un pedido con audio es una transcripción, aunque llegue por otro slot.
    let audio = slot("transcript.audio").unwrap();
    assert_eq!(task_for_slot(&audio), Some("transcription"));
    assert_eq!(task_model(&audio, &tasks), Some("gemini-3.7-pro"));
  }
}
