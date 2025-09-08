package com.example.Backend.mappers;

import com.example.Backend.dtos.spec.Field;
import com.example.Backend.dtos.spec.SpecFull;
import com.example.Backend.models.SpecField;
import com.example.Backend.models.SpecGroup;
import com.example.Backend.models.SpecValue;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class SpecMapper {

    public Field mapToField(SpecField specField) {
        List<SpecValue> specValue = specField.getSpecValues();
        List<String> value = new ArrayList<>();
        specValue.stream().map(valuess -> {
            if(valuess.getNumberValue() != null){
                value.add(valuess.getNumberValue().toString());
            }else if(valuess.getTextValue() != null){
                value.add(valuess.getTextValue().toString());
            }else if(valuess.getBooleanValue() != null){
                value.add(valuess.getBooleanValue().toString());
            }else  if(valuess.getDateValue() != null){
                value.add(valuess.getDateValue().toString());
            }else {
                value.add("");
            }
            return value;
        });
        return Field.builder()
                .name(specField.getLabel())
                .value(value)
                .build();
    }
}
