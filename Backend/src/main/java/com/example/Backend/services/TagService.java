package com.example.Backend.services;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.Backend.models.Tag;
import com.example.Backend.repositorys.TagRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class TagService {

    private final TagRepository tagRepository;

    public Tag createTag(String name, String color) {
        if (tagRepository.existsByNameIgnoreCase(name)) {
            throw new IllegalArgumentException("Tag name already exists: " + name);
        }
        Tag tag = Tag.builder().name(name).color(color).build();
        return tagRepository.save(tag);
    }

    public Tag updateTag(Long id, String name, String color) {
        Tag tag = tagRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Tag not found: " + id));
        if (name != null && !name.isBlank() && !name.equalsIgnoreCase(tag.getName())) {
            if (tagRepository.existsByNameIgnoreCase(name)) {
                throw new IllegalArgumentException("Tag name already exists: " + name);
            }
            tag.setName(name);
        }
        if (color != null) {
            tag.setColor(color);
        }
        return tagRepository.save(tag);
    }

    public void deleteTag(Long id) {
        tagRepository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public List<Tag> listTags() {
        return tagRepository.findAll();
    }
}


